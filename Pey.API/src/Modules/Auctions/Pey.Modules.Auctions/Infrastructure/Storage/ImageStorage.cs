using System.Data.Common;
using System.Net;
using Amazon.Runtime;
using Amazon.S3;
using Amazon.S3.Model;
using Amazon.S3.Util;
using Microsoft.Extensions.Configuration;

namespace Pey.Modules.Auctions.Infrastructure.Storage;

// The only class that talks to MinIO. MinIO understands Amazon S3's API, so this uses Amazon's own
// package; moving to a real S3 later needs another connection string, not other code.
internal sealed class ImageStorage : IDisposable
{
    private const string BucketName = "pey-images";
    private static readonly TimeSpan UploadUrlLifetime = TimeSpan.FromMinutes(5);

    private readonly AmazonS3Client _client;

    public ImageStorage(IConfiguration configuration)
    {
        // "minio" matches AddMinioContainer("minio") in the AppHost. The value looks like
        // "Endpoint=http://localhost:1234;AccessKey=...;SecretKey=...".
        var connectionString = new DbConnectionStringBuilder
        {
            ConnectionString = configuration.GetConnectionString("minio")
                ?? throw new InvalidOperationException("Connection string 'minio' is missing.")
        };

        var endpoint = ((string)connectionString["Endpoint"]).TrimEnd('/');

        _client = new AmazonS3Client(
            (string)connectionString["AccessKey"],
            (string)connectionString["SecretKey"],
            new AmazonS3Config
            {
                ServiceURL = endpoint,
                // Addresses like localhost:1234/pey-images/... instead of pey-images.localhost:1234/...
                ForcePathStyle = true,
                AuthenticationRegion = "us-east-1", // MinIO's default; part of every signature.
                // Otherwise the package adds a checksum to the upload address that the browser
                // would have to calculate as well.
                RequestChecksumCalculation = RequestChecksumCalculation.WHEN_REQUIRED,
            });

        PublicBaseUrl = $"{endpoint}/{BucketName}/";
    }

    // Base + object key = the address of an image. Only the key is stored in the database, so the
    // storage can move to another address without changing any row.
    public string PublicBaseUrl { get; }

    // The key is made here and not from the user's file name: two sellers may both upload "1.jpg",
    // and a name can contain anything. The random Guid also makes a draft's photos impossible to guess.
    public static string CreateObjectKey(Guid auctionId) => $"{GetKeyPrefix(auctionId)}{Guid.NewGuid():N}";

    public static string GetKeyPrefix(Guid auctionId) => $"auctions/{auctionId}/";

    // An address that lets whoever has it upload this one file, for five minutes, without knowing our
    // secret key: the signature in the address proves that we allowed it.
    public Task<string> CreateUploadUrlAsync(string objectKey, string contentType, long size)
    {
        var request = new GetPreSignedUrlRequest
        {
            BucketName = BucketName,
            Key = objectKey,
            Verb = HttpVerb.PUT,
            Expires = DateTime.UtcNow.Add(UploadUrlLifetime),
            Protocol = PublicBaseUrl.StartsWith("https:", StringComparison.Ordinal) ? Protocol.HTTPS : Protocol.HTTP,
            ContentType = contentType,
        };

        // Type and size are part of the signature. If the browser sends a bigger file or another
        // type than it asked for, the signature no longer fits and MinIO refuses the upload.
        request.Headers.ContentLength = size;

        return _client.GetPreSignedURLAsync(request);
    }

    public async Task<bool> ExistsAsync(string objectKey, CancellationToken cancellationToken)
    {
        try
        {
            // Asks for the file's metadata only, not for the file.
            await _client.GetObjectMetadataAsync(BucketName, objectKey, cancellationToken);
            return true;
        }
        catch (AmazonS3Exception ex) when (ex.StatusCode == HttpStatusCode.NotFound)
        {
            return false;
        }
    }

    public Task DeleteAsync(string objectKey, CancellationToken cancellationToken) =>
        _client.DeleteObjectAsync(BucketName, objectKey, cancellationToken);

    public async Task EnsureBucketAsync()
    {
        if (!await AmazonS3Util.DoesS3BucketExistV2Async(_client, BucketName))
        {
            await _client.PutBucketAsync(BucketName);
        }

        // Everyone may read a file whose address they know, because <img> can't send a token.
        // Nothing else is public: no listing, no uploading, no deleting.
        await _client.PutBucketPolicyAsync(BucketName, $$"""
            {
              "Version": "2012-10-17",
              "Statement": [{
                "Effect": "Allow",
                "Principal": { "AWS": ["*"] },
                "Action": ["s3:GetObject"],
                "Resource": ["arn:aws:s3:::{{BucketName}}/*"]
              }]
            }
            """);
    }

    public void Dispose() => _client.Dispose();
}
