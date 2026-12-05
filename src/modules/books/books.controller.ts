import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { BooksService, type Book } from './books.service.js';

/**
 * Controller HTTP untuk resource Buku pada sistem Perpustakaan Digital.
 * Menangani endpoint GET /books, GET /books/:id, dan POST /books.
 */
@Controller('books')
export class BooksController {
  // Dependency Injection: NestJS menyuntikkan instance BooksService secara otomatis
  constructor(private readonly booksService: BooksService) {}

  /**
   * GET /books — Menampilkan seluruh data buku.
   */
  @Get()
  findAll(): Book[] {
    return this.booksService.findAll();
  }

  /**
   * GET /books/:id — Menampilkan detail satu buku berdasarkan ID numerik.
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Book {
    return this.booksService.findOne(id);
  }

  /**
   * POST /books — Menambahkan buku baru ke katalog perpustakaan.
   */
  @Post()
  create(@Body() createBookDto: Omit<Book, 'id'>): Book {
    return this.booksService.create(createBookDto);
  }
}
