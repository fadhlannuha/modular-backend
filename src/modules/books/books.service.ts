import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';

/**
 * Kontrak data untuk entitas Buku di sistem Perpustakaan Digital.
 */
export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  stock: number;
}

/**
 * Service yang menangani logika bisnis pengelolaan data buku (in-memory)
 * termasuk operasi CRUD sederhana dan pembaruan stok buku secara terkontrol.
 */
@Injectable()
export class BooksService {
  private readonly logger = new Logger(BooksService.name);

  // Data awal buku tersimpan sementara di memori
  private books: Book[] = [
    {
      id: 1,
      title: 'Clean Code',
      author: 'Robert C. Martin',
      isbn: '978-0132350884',
      stock: 3,
    },
    {
      id: 2,
      title: 'Designing Data-Intensive Applications',
      author: 'Martin Kleppmann',
      isbn: '978-1449373320',
      stock: 2,
    },
    {
      id: 3,
      title: 'NestJS in Action',
      author: 'Kamil Mysliwiec',
      isbn: '978-1617298394',
      stock: 1,
    },
    {
      id: 4,
      title: 'Domain-Driven Design',
      author: 'Eric Evans',
      isbn: '978-0321125215',
      stock: 4,
    },
    {
      id: 5,
      title: 'Refactoring',
      author: 'Martin Fowler',
      isbn: '978-0134757599',
      stock: 0,
    },
  ];

  /**
   * Mengambil seluruh daftar buku yang tersedia di perpustakaan.
   */
  findAll(): Book[] {
    this.logger.log(`Mengambil daftar semua buku (total: ${this.books.length})`);
    return this.books;
  }

  /**
   * Mencari satu buku berdasarkan ID.
   * Melempar NotFoundException (404) apabila buku tidak ditemukan.
   */
  findOne(id: number): Book {
    const book = this.books.find((b) => b.id === id);
    if (!book) {
      this.logger.warn(`Buku dengan id ${id} tidak ditemukan`);
      throw new NotFoundException(`Buku dengan id ${id} tidak ditemukan`);
    }
    return book;
  }

  /**
   * Menambahkan buku baru ke katalog perpustakaan setelah memvalidasi input.
   */
  create(data: Omit<Book, 'id'>): Book {
    if (!data.title?.trim() || !data.author?.trim() || !data.isbn?.trim()) {
      throw new BadRequestException('Field title, author, dan isbn wajib diisi');
    }

    if (!Number.isInteger(data.stock) || data.stock < 0) {
      throw new BadRequestException('Stock harus berupa bilangan bulat >= 0');
    }

    const newBook: Book = {
      id: this.books.length + 1,
      title: data.title.trim(),
      author: data.author.trim(),
      isbn: data.isbn.trim(),
      stock: data.stock,
    };

    this.books.push(newBook);
    this.logger.log(
      `Buku baru ditambahkan: [${newBook.id}] "${newBook.title}" (stok: ${newBook.stock})`,
    );
    return newBook;
  }

  /**
   * Mengurangi stok buku sebanyak 1 saat terjadi peminjaman.
   * Memastikan stok tersedia (> 0) sebelum dikurangi.
   */
  decreaseStock(id: number): Book {
    const book = this.findOne(id);
    if (book.stock <= 0) {
      this.logger.warn(
        `Gagal meminjam buku [${book.id}] "${book.title}": stok habis`,
      );
      throw new BadRequestException(
        `Stok buku "${book.title}" sedang habis (stok: 0)`,
      );
    }

    book.stock -= 1;
    this.logger.log(
      `Stok buku [${book.id}] "${book.title}" dikurangi menjadi ${book.stock}`,
    );
    return book;
  }

  /**
   * Menambah stok buku sebanyak 1 saat buku dikembalikan oleh anggota.
   */
  increaseStock(id: number): Book {
    const book = this.findOne(id);
    book.stock += 1;
    this.logger.log(
      `Stok buku [${book.id}] "${book.title}" ditambah kembali menjadi ${book.stock}`,
    );
    return book;
  }
}
