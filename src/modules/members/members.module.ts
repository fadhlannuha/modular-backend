import { Module } from '@nestjs/common';
import { MembersController } from './members.controller.js';
import { MembersService } from './members.service.js';

/**
 * Modul fitur Members untuk domain keanggotaan Perpustakaan Digital.
 * Mengekspor MembersService agar dapat digunakan oleh LoansModule via Dependency Injection.
 */
@Module({
  controllers: [MembersController],
  providers: [MembersService],
  exports: [MembersService],
})
export class MembersModule {}
