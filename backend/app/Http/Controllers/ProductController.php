<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    // ✅ tampilkan semua produk (dengan category)
    public function index()
    {
        $products = Product::with('category')->get();
        return response()->json($products);
    }

    // ✅ tambah produk
    public function store(Request $request)
    {
        $request->validate([
            'code'        => 'required|unique:products,code',
            'name'        => 'required|string|max:255',
            'price'       => 'required|numeric|min:0',
            'description'   => 'nullable|string',
            'stock'       => 'required|integer|min:0',
            'category_id' => 'required|exists:categories,id',
        ]);

        $product = Product::create($request->only([
            'code', 'name', 'price','description', 'stock', 'category_id'
        ]));

        return response()->json([
            'message' => 'Produk berhasil ditambahkan',
            'product' => $product->load('category')
        ], 201);
    }

    // ✅ detail produk
    public function show($id)
    {
        $product = Product::with('category')->findOrFail($id);
        return response()->json($product);
    }

    // ✅ update produk
    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        $request->validate([
            'code'        => 'sometimes|required|unique:products,code,' . $id,
            'name'        => 'sometimes|required|string|max:255',
            'price'       => 'sometimes|required|numeric|min:0',
            'stock'       => 'sometimes|required|integer|min:0',
            'description' => 'nullable|string',
            'category_id' => 'sometimes|required|exists:categories,id',
        ]);

        $product->update($request->only([
            'code', 'name', 'price', 'description', 'stock', 'category_id'
        ]));

        return response()->json([
            'message' => 'Produk berhasil diperbarui',
            'product' => $product->load('category')
        ]);
    }

    // ✅ hapus produk
    public function destroy($id)
    {
        $product = Product::findOrFail($id);
        $product->delete();

        return response()->json([
            'message' => 'Produk berhasil dihapus'
        ]);
    }
}
