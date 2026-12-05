import { Controller, Get, Post, Body } from '@nestjs/common';
import { LoansService, type Loan } from './loans.service.js';

/**
 * Bentuk payload request untuk membuat peminjaman baru.
 */
interface CreateLoanDto {
  bookId: number;
  memberId: number;
}

/**
 * Controller HTTP untuk resource Peminjaman (Loans) pada sistem Perpustakaan Digital.
 * Menangani endpoint GET /loans dan POST /loans.
 */
@Controller('loans')
export class LoansController {
  // Dependency Injection: NestJS menyuntikkan instance LoansService secara otomatis
  constructor(private readonly loansService: LoansService) {}

  /**
   * GET /loans — Menampilkan seluruh daftar peminjaman.
   */
  @Get()
  findAll(): Loan[] {
    return this.loansService.findAll();
  }

  /**
   * POST /loans — Membuat transaksi peminjaman buku baru.
   */
  @Post()
  create(@Body() dto: CreateLoanDto): Loan {
    return this.loansService.create(dto.bookId, dto.memberId);
  }
}
