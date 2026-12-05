import { Module } from '@nestjs/common';
import { LoansController } from './loans.controller.js';
import { LoansService } from './loans.service.js';
import { BooksModule } from '../books/books.module.js';
import { MembersModule } from '../members/members.module.js';

/**
 * Modul fitur Loans untuk domain peminjaman buku Perpustakaan Digital.
 * Mengimpor BooksModule dan MembersModule agar LoansService dapat mengakses
 * BooksService dan MembersService melalui mekanisme Dependency Injection.
 */
@Module({
  imports: [BooksModule, MembersModule],
  controllers: [LoansController],
  providers: [LoansService],
})
export class LoansModule {}
