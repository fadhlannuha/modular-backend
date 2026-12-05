import { Injectable, BadRequestException } from '@nestjs/common';
import { BooksService } from '../books/books.service.js';
import { MembersService } from '../members/members.service.js';

/**
 * Kontrak data untuk entitas Peminjaman (Loan) di sistem Perpustakaan Digital.
 * returnDate bernilai null selama buku masih aktif dipinjam.
 */
export interface Loan {
  id: number;
  bookId: number;
  memberId: number;
  loanDate: string;
  returnDate: string | null;
}

/**
 * Service yang mengelola proses bisnis peminjaman buku.
 * Berkomunikasi dengan BooksService dan MembersService melalui Dependency Injection.
 */
@Injectable()
export class LoansService {
  private loans: Loan[] = [];

  // Dependency Injection lintas modul (instance singleton dari BooksModule & MembersModule)
  constructor(
    private readonly booksService: BooksService,
    private readonly membersService: MembersService,
  ) {}

  /**
   * Mengambil seluruh riwayat peminjaman (aktif maupun sudah dikembalikan).
   */
  findAll(): Loan[] {
    return this.loans;
  }

  /**
   * Mencatat peminjaman baru setelah memvalidasi keberadaan member,
   * keberadaan buku, dan ketersediaan stok buku (> 0).
   */
  create(bookId: number, memberId: number): Loan {
    if (
      !Number.isInteger(bookId) ||
      bookId <= 0 ||
      !Number.isInteger(memberId) ||
      memberId <= 0
    ) {
      throw new BadRequestException(
        'bookId dan memberId harus berupa bilangan bulat positif',
      );
    }

    // Validasi 1: Member harus terdaftar (melempar 404 otomatis bila tidak ada)
    this.membersService.findOne(memberId);

    // Validasi 2 & 3: Buku harus ada dan stok > 0, lalu kurangi stok sebanyak 1
    this.booksService.decreaseStock(bookId);

    const loan: Loan = {
      id: this.loans.length + 1,
      bookId,
      memberId,
      loanDate: new Date().toISOString(),
      returnDate: null,
    };

    this.loans.push(loan);
    return loan;
  }
}
