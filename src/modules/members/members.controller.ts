import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { MembersService, type Member } from './members.service.js';

/**
 * Controller HTTP untuk resource Anggota (Members) pada sistem Perpustakaan Digital.
 * Menangani endpoint GET /members, GET /members/:id, dan POST /members.
 */
@Controller('members')
export class MembersController {
  // Dependency Injection: NestJS menyuntikkan instance MembersService secara otomatis
  constructor(private readonly membersService: MembersService) {}

  /**
   * GET /members — Menampilkan seluruh daftar anggota perpustakaan.
   */
  @Get()
  findAll(): Member[] {
    return this.membersService.findAll();
  }

  /**
   * GET /members/:id — Menampilkan detail satu anggota berdasarkan ID numerik.
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Member {
    return this.membersService.findOne(id);
  }

  /**
   * POST /members — Mendaftarkan anggota baru ke perpustakaan.
   */
  @Post()
  create(@Body() createMemberDto: Omit<Member, 'id'>): Member {
    return this.membersService.create(createMemberDto);
  }
}
