import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { AccountService } from '../../application/services/account.service';
import { CreateAccountDto } from '../../application/dto/create-account.dto';
import { UpdateAccountDto } from '../../application/dto/update-account.dto';
import { Account } from '../../domain/entities/account.entity';
import { AccountCursorPage } from '../../domain/repositories/account.repository';
import { AccountCursorQueryDto } from '../../application/dto/account-cursor-query.dto';

@Controller('accounts')
export class AccountController {
  constructor(private readonly service: AccountService) {}

  @Post('cursor')
  findCursor(@Body() query: AccountCursorQueryDto): Promise<AccountCursorPage> {
    return this.service.findCursor(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string): Promise<Account | null> {
    return this.service.findById(id);
  }

  @Post('create')
  create(@Body() dto: CreateAccountDto): Promise<Account> {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateAccountDto): Promise<Account | null> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<Account | null> {
    return this.service.delete(id);
  }
}
