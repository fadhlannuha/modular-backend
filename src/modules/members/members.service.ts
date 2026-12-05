import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';

/**
 * Tipe keanggotaan yang didukung oleh sistem Perpustakaan Digital.
 */
export type MemberType = 'student' | 'lecturer' | 'public';

const VALID_MEMBER_TYPES: readonly MemberType[] = [
  'student',
  'lecturer',
  'public',
];

/**
 * Kontrak data untuk entitas Anggota (Member) di sistem Perpustakaan Digital.
 */
export interface Member {
  id: number;
  name: string;
  email: string;
  memberType: MemberType;
}

/**
 * Service yang menangani logika bisnis pengelolaan data anggota perpustakaan (in-memory).
 */
@Injectable()
export class MembersService {
  private readonly logger = new Logger(MembersService.name);

  // Data awal anggota tersimpan sementara di memori
  private members: Member[] = [
    {
      id: 1,
      name: 'Rina Kusuma',
      email: 'rina.kusuma@student.ac.id',
      memberType: 'student',
    },
    {
      id: 2,
      name: 'Dimas Pratama',
      email: 'dimas.pratama@student.ac.id',
      memberType: 'student',
    },
    {
      id: 3,
      name: 'Dr. Hendra Wijaya',
      email: 'hendra.wijaya@dosen.ac.id',
      memberType: 'lecturer',
    },
  ];

  /**
   * Mengambil seluruh daftar anggota perpustakaan.
   */
  findAll(): Member[] {
    this.logger.log(
      `Mengambil daftar semua anggota (total: ${this.members.length})`,
    );
    return this.members;
  }

  /**
   * Mencari satu anggota berdasarkan ID.
   * Melempar NotFoundException (404) apabila anggota tidak ditemukan.
   */
  findOne(id: number): Member {
    const member = this.members.find((m) => m.id === id);
    if (!member) {
      this.logger.warn(`Member dengan id ${id} tidak ditemukan`);
      throw new NotFoundException(`Member dengan id ${id} tidak ditemukan`);
    }
    return member;
  }

  /**
   * Mendaftarkan anggota baru setelah memvalidasi field wajib dan tipe keanggotaan.
   */
  create(data: Omit<Member, 'id'>): Member {
    if (!data.name?.trim() || !data.email?.trim()) {
      throw new BadRequestException('Field name dan email wajib diisi');
    }

    if (!VALID_MEMBER_TYPES.includes(data.memberType)) {
      throw new BadRequestException(
        `memberType tidak valid. Pilihan yang tersedia: ${VALID_MEMBER_TYPES.join(', ')}`,
      );
    }

    const newMember: Member = {
      id: this.members.length + 1,
      name: data.name.trim(),
      email: data.email.trim(),
      memberType: data.memberType,
    };

    this.members.push(newMember);
    this.logger.log(
      `Anggota baru terdaftar: [${newMember.id}] ${newMember.name} (${newMember.memberType})`,
    );
    return newMember;
  }
}
