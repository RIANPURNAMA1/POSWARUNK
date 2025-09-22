<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AuthController extends Controller
{
    // TAMPILKAN SEMUA USER
    public function index()
    {
        $users = User::all();
        return response()->json([
            'success' => true,
            'users'   => $users
        ]);
    }

    // TAMPILKAN DETAIL USER BERDASARKAN ID
    public function show($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'User tidak ditemukan'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'user'    => $user
        ]);
    }

    // TAMBAH USER BARU
    public function store(Request $request)
    {
        $request->validate([
            'name'     => 'required|string|max:100',
            'username' => 'required|string|unique:users',
            'password' => 'required|min:6',
            'role'     => 'in:admin,kasir'
        ]);

        $user = User::create([
            'name'     => $request->name,
            'username' => $request->username,
            'password' => Hash::make($request->password),
            'role'     => $request->role ?? 'kasir',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'User berhasil ditambahkan',
            'user'    => $user
        ], 201);
    }

    // UPDATE USER
    public function update(Request $request, $id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'User tidak ditemukan'
            ], 404);
        }

        $request->validate([
            'name'     => 'sometimes|string|max:100',
            'username' => 'sometimes|string|unique:users,username,' . $id,
            'password' => 'nullable|min:6',
            'role'     => 'in:admin,kasir'
        ]);

        $user->update([
            'name'     => $request->name ?? $user->name,
            'username' => $request->username ?? $user->username,
            'password' => $request->password ? Hash::make($request->password) : $user->password,
            'role'     => $request->role ?? $user->role,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'User berhasil diupdate',
            'user'    => $user
        ]);
    }

    // HAPUS USER
    public function destroy($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'User tidak ditemukan'
            ], 404);
        }

        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User berhasil dihapus'
        ]);
    }

    // LOGIN
    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string'
        ]);

        $user = User::where('username', $request->username)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Username atau password salah'
            ], 401);
        }

        // Hapus token lama agar 1 user = 1 sesi
        $user->tokens()->delete();

        // Buat token baru (Laravel Sanctum)
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login berhasil',
            'user'    => $user,
            'token'   => $token
        ]);
    }

    // REGISTER & AUTHTOKEN
public function register(Request $request)
{
    $request->validate([
        'name'     => 'required|string|max:100',
        'username' => 'required|string|unique:users',
        'password' => 'required|min:6',
        'role'     => 'in:admin,kasir'
    ]);

    // Buat user baru
    $user = User::create([
        'name'     => $request->name,
        'username' => $request->username,
        'password' => Hash::make($request->password),
        'role'     => $request->role ?? 'kasir',
    ]);

    // Buat token untuk user baru (Laravel Sanctum)
    $token = $user->createToken('auth_token')->plainTextToken;

    return response()->json([
        'success' => true,
        'message' => 'Register berhasil',
        'user'    => $user,
        'role'    => $user->role,
        'token'   => $token
    ], 201);
}


    // LOGOUT
    public function logout(Request $request)
    {
        $request->user()->tokens()->delete();
        return response()->json([
            'success' => true,
            'message' => 'Logout berhasil'
        ]);
    }
}
