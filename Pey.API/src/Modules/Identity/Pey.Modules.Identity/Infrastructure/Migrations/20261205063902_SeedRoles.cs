using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Pey.Modules.Identity.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class SeedRoles : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                schema: "identity",
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { new Guid("53272723-c29e-4eee-969d-3f865241d3e7"), "53272723-c29e-4eee-969d-3f865241d3e7", "Admin", "ADMIN" },
                    { new Guid("deb58f50-e3af-4caa-9b0e-56fefeea6f19"), "deb58f50-e3af-4caa-9b0e-56fefeea6f19", "Seller", "SELLER" },
                    { new Guid("f92023ef-d6af-4c70-b8b9-6b8032cec39d"), "f92023ef-d6af-4c70-b8b9-6b8032cec39d", "Buyer", "BUYER" }
                });

            // Hand-written: users registered before roles existed get the default Buyer role,
            // the same as new users get from RegisterHandler.
            migrationBuilder.Sql("""
                INSERT INTO identity."AspNetUserRoles" ("UserId", "RoleId")
                SELECT "Id", 'f92023ef-d6af-4c70-b8b9-6b8032cec39d' FROM identity."AspNetUsers";
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                schema: "identity",
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: new Guid("53272723-c29e-4eee-969d-3f865241d3e7"));

            migrationBuilder.DeleteData(
                schema: "identity",
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: new Guid("deb58f50-e3af-4caa-9b0e-56fefeea6f19"));

            migrationBuilder.DeleteData(
                schema: "identity",
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: new Guid("f92023ef-d6af-4c70-b8b9-6b8032cec39d"));
        }
    }
}
