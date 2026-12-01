<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id'); // no ->constrained(): no index
            $table->string('title');
            $table->text('body');
            $table->timestamps();
        });
        Schema::create('comments', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('post_id');
            $table->string('body');
            $table->timestamps();
            $table->index('post_id');
            $table->index(['post_id', 'created_at']);
        });
        Schema::create('legacy_imports', function (Blueprint $table) {
            $table->string('sku');
            $table->integer('qty');
        });
    }
};
