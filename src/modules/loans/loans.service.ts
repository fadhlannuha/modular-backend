import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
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
 * Service yang mengelola proses bisnis peminjaman dan pengembalian buku.
 * Berkomunikasi dengan BooksService dan MembersService melalui Dependency Injection.
 */
@Injectable()
export class LoansService {
  private readonly logger = new Logger(LoansService.name);
  private readonly maxActiveLoansPerMember = 3;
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
    this.logger.log(
      `Mengambil seluruh data peminjaman (total: ${this.loans.length})`,
    );
    return this.loans;
  }

  /**
   * Mencari satu data peminjaman berdasarkan ID.
   * Melempar NotFoundException (404) apabila tidak ditemukan.
   */
  findOne(id: number): Loan {
    const loan = this.loans.find((l) => l.id === id);
    if (!loan) {
      this.logger.warn(`Peminjaman dengan id ${id} tidak ditemukan`);
      throw new NotFoundException(`Peminjaman dengan id ${id} tidak ditemukan`);
    }
    return loan;
  }

  /**
   * Mengambil daftar peminjaman yang masih aktif (returnDate === null) untuk member tertentu.
   */
  findActiveByMember(memberId: number): Loan[] {
    // Pastikan member terdaftar terlebih dahulu (melempar 404 jika tidak ada)
    const member = this.membersService.findOne(memberId);
    const activeLoans = this.loans.filter(
      (loan) => loan.memberId === memberId && loan.returnDate === null,
    );

    this.logger.log(
      `Mengambil peminjaman aktif untuk member [${member.id}] ${member.name}: ${activeLoans.length} buku`,
    );
    return activeLoans;
  }

  /**
   * Mencatat peminjaman baru setelah memvalidasi:
   * 1. Format ID valid (bilangan bulat positif)
   * 2. Member terdaftar
   * 3. Buku terdaftar
   * 4. Jumlah pinjaman aktif member belum mencapai batas maksimal (3 buku)
   * 5. Stok buku tersedia (> 0), lalu mengurangi stok buku sebanyak 1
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
    const member = this.membersService.findOne(memberId);

    // Validasi 2: Buku harus terdaftar (melempar 404 otomatis bila tidak ada)
    const book = this.booksService.findOne(bookId);

    // Validasi 3: Batas maksimal 3 buku aktif per member
    const activeLoansCount = this.loans.filter(
      (loan) => loan.memberId === memberId && loan.returnDate === null,
    ).length;

    if (activeLoansCount >= this.maxActiveLoansPerMember) {
      this.logger.warn(
        `Peminjaman ditolak: member [${member.id}] ${member.name} sudah meminjam ${activeLoansCount} buku aktif`,
      );
      throw new BadRequestException(
        `Member "${member.name}" sudah mencapai batas maksimal peminjaman (${this.maxActiveLoansPerMember} buku aktif)`,
      );
    }

    // Validasi 4: Stok buku harus > 0 dan kurangi stok sebanyak 1
    this.booksService.decreaseStock(book.id);

    const loan: Loan = {
      id: this.loans.length + 1,
      bookId,
      memberId,
      loanDate: new Date().toISOString(),
      returnDate: null,
    };

    this.loans.push(loan);
    this.logger.log(
      `Peminjaman berhasil dibuat: loan #${loan.id} — member [${member.id}] ${member.name} meminjam "${book.title}"`,
    );
    return loan;
  }

  /**
   * Memproses pengembalian buku berdasarkan ID peminjaman.
   * Mengisi returnDate dengan waktu saat ini dan menambah stok buku kembali (+1).
   */
  returnBook(id: number): Loan {
    const loan = this.findOne(id);

    if (loan.returnDate !== null) {
      this.logger.warn(
        `Pengembalian ditolak: loan #${loan.id} sudah dikembalikan pada ${loan.returnDate}`,
      );
      throw new BadRequestException(
        `Peminjaman dengan id ${id} sudah dikembalikan sebelumnya`,
      );
    }

    loan.returnDate = new Date().toISOString();
    this.booksService.increaseStock(loan.bookId);

    this.logger.log(
      `Buku berhasil dikembalikan: loan #${loan.id} (bookId: ${loan.bookId}, memberId: ${loan.memberId})`,
    );
    return loan;
  }
}
