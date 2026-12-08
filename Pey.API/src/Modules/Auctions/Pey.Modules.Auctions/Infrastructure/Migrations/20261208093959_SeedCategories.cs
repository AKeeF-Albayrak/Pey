using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Pey.Modules.Auctions.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class SeedCategories : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                schema: "auctions",
                table: "Categories",
                columns: new[] { "Id", "Name", "Slug" },
                values: new object[,]
                {
                    { new Guid("81c2ac82-a9f2-4447-97f9-e7154ec739cb"), "Moda", "moda" },
                    { new Guid("a3bb9ea4-c83f-4916-b9a7-d7ed3e437607"), "Koleksiyon", "koleksiyon" },
                    { new Guid("af32b3ea-6673-49d4-b372-12d3d60c5c4d"), "Elektronik", "elektronik" },
                    { new Guid("cce566f6-741e-4e01-bd99-8775a5e7c41e"), "Ev & Yaşam", "ev-yasam" },
                    { new Guid("df55931e-4c3c-4b06-8659-b5f97911c660"), "Spor & Outdoor", "spor-outdoor" },
                    { new Guid("feb5f62d-beb5-4895-99f9-c5459104c9e0"), "Kitap & Hobi", "kitap-hobi" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                schema: "auctions",
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("81c2ac82-a9f2-4447-97f9-e7154ec739cb"));

            migrationBuilder.DeleteData(
                schema: "auctions",
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("a3bb9ea4-c83f-4916-b9a7-d7ed3e437607"));

            migrationBuilder.DeleteData(
                schema: "auctions",
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("af32b3ea-6673-49d4-b372-12d3d60c5c4d"));

            migrationBuilder.DeleteData(
                schema: "auctions",
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("cce566f6-741e-4e01-bd99-8775a5e7c41e"));

            migrationBuilder.DeleteData(
                schema: "auctions",
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("df55931e-4c3c-4b06-8659-b5f97911c660"));

            migrationBuilder.DeleteData(
                schema: "auctions",
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("feb5f62d-beb5-4895-99f9-c5459104c9e0"));
        }
    }
}
