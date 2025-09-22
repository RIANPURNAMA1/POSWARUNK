<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('category_id');
            $table->string('code')->unique(); // kode unik produk
            $table->string('name'); // nama produkq
            $table->text('description')->nullable(); // deskripsi produk
            $table->decimal('price', 12, 2); // harga produk
            $table->integer('stock')->default(0); // jumlah stok
            $table->timestamps();
            // Foreign Key
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
