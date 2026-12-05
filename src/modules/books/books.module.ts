import { Module } from '@nestjs/common';
import { BooksController } from './books.controller.js';
import { BooksService } from './books.service.js';

/**
 * Modul fitur Books untuk domain katalog buku Perpustakaan Digital.
 * Mengekspor BooksService agar dapat digunakan oleh LoansModule via Dependency Injection.
 */
@Module({
  controllers: [BooksController],
  providers: [BooksService],
  exports: [BooksService],
})
export class BooksModule {}
