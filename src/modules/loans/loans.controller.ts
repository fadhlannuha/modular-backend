import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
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
 * Menyediakan endpoint CRUD dasar serta fitur tambahan pengembalian buku
 * dan daftar peminjaman aktif per anggota.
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
   * GET /loans/member/:memberId/active — Menampilkan daftar peminjaman aktif milik member tertentu.
   */
  @Get('member/:memberId/active')
  findActiveByMember(@Param('memberId', ParseIntPipe) memberId: number): Loan[] {
    return this.loansService.findActiveByMember(memberId);
  }

  /**
   * GET /loans/:id — Menampilkan detail satu transaksi peminjaman berdasarkan ID.
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Loan {
    return this.loansService.findOne(id);
  }

  /**
   * POST /loans — Membuat transaksi peminjaman buku baru.
   */
  @Post()
  create(@Body() dto: CreateLoanDto): Loan {
    return this.loansService.create(dto.bookId, dto.memberId);
  }

  /**
   * PATCH /loans/:id/return — Mengembalikan buku dan menambah stok buku kembali.
   */
  @Patch(':id/return')
  returnBook(@Param('id', ParseIntPipe) id: number): Loan {
    return this.loansService.returnBook(id);
  }
}
