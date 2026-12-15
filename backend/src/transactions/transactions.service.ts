import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTransactionDto } from './dto/create-transaction.dto.js';
import { QueryTransactionDto } from './dto/query-transaction.dto.js';
import { UpdateTransactionDto } from './dto/update-transaction.dto.js';
import { Transaction } from './transaction.entity.js';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
  ) {}

  async findAll(userId: string, query: QueryTransactionDto) {
    const qb = this.transactionsRepository
      .createQueryBuilder('t')
      .where('t.userId = :userId', { userId })
      .orderBy('t.date', 'DESC')
      .addOrderBy('t.createdAt', 'DESC');

    if (query.type) {
      qb.andWhere('t.type = :type', { type: query.type });
    }

    if (query.category) {
      qb.andWhere('t.category = :category', { category: query.category });
    }

    if (query.search?.trim()) {
      qb.andWhere('(LOWER(t.title) LIKE :search OR LOWER(t.category) LIKE :search)', {
        search: `%${query.search.trim().toLowerCase()}%`,
      });
    }

    const items = await qb.getMany();

    // Compute overall summary across all user's transactions
    const allUserTransactions = await this.transactionsRepository.find({
      where: { userId },
      select: { amount: true, type: true },
    });

    let totalIncome = 0;
    let totalExpense = 0;

    for (const tx of allUserTransactions) {
      if (tx.type === 'income') {
        totalIncome += tx.amount;
      } else {
        totalExpense += tx.amount;
      }
    }

    return {
      items,
      summary: {
        totalIncome,
        totalExpense,
        balance: totalIncome - totalExpense,
        count: allUserTransactions.length,
      },
    };
  }

  async findOne(id: string, userId: string): Promise<Transaction> {
    const transaction = await this.transactionsRepository.findOne({
      where: { id, userId },
    });

    if (!transaction) {
      throw new NotFoundException('Transaksi tidak ditemukan');
    }

    return transaction;
  }

  async create(userId: string, dto: CreateTransactionDto): Promise<Transaction> {
    const transaction = this.transactionsRepository.create({
      title: dto.title.trim(),
      amount: dto.amount,
      type: dto.type,
      category: dto.category.trim(),
      date: dto.date,
      notes: dto.notes?.trim() || null,
      userId,
    });

    return this.transactionsRepository.save(transaction);
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateTransactionDto,
  ): Promise<Transaction> {
    const transaction = await this.findOne(id, userId);

    if (dto.title !== undefined) transaction.title = dto.title.trim();
    if (dto.amount !== undefined) transaction.amount = dto.amount;
    if (dto.type !== undefined) transaction.type = dto.type;
    if (dto.category !== undefined) transaction.category = dto.category.trim();
    if (dto.date !== undefined) transaction.date = dto.date;
    if (dto.notes !== undefined) transaction.notes = dto.notes.trim() || null;

    return this.transactionsRepository.save(transaction);
  }

  async remove(id: string, userId: string): Promise<{ message: string }> {
    const transaction = await this.findOne(id, userId);
    await this.transactionsRepository.remove(transaction);
    return { message: 'Transaksi berhasil dihapus' };
  }
}
