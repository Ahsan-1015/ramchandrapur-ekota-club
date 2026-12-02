import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Transaction, TransactionDocument } from './schemas/transaction.schema';
import { TransactionInput } from '@ramchandrapur/validation';
import { RedisService } from '../redis/redis.service';

const FINANCE_CACHE_PREFIX = 'rec:finance:';
const FINANCE_CACHE_TTL_SEC = 300;

@Injectable()
export class FinanceService {
  constructor(
    @InjectModel(Transaction.name)
    private readonly transactionModel: Model<TransactionDocument>,
    private readonly redisService: RedisService,
  ) {}

  async create(input: TransactionInput, userId: string) {
    const txn = new this.transactionModel({
      ...input,
      performedBy: userId,
      transactionDate: new Date(input.transactionDate),
    });
    const saved = await txn.save();
    await this.redisService.delByPrefix(FINANCE_CACHE_PREFIX);
    return saved;
  }

  async findAll() {
    return this.redisService.getOrSet(
      `${FINANCE_CACHE_PREFIX}transactions`,
      FINANCE_CACHE_TTL_SEC,
      () =>
        this.transactionModel
          .find()
          .sort({ transactionDate: -1 })
          .populate('performedBy', 'email role')
          .lean()
          .exec(),
    );
  }

  async getSummary() {
    return this.redisService.getOrSet(
      `${FINANCE_CACHE_PREFIX}summary`,
      FINANCE_CACHE_TTL_SEC,
      async () => {
        const result = await this.transactionModel.aggregate([
          { $match: { isVerified: true } },
          {
            $group: {
              _id: '$type',
              totalAmount: { $sum: '$amount' },
            },
          },
        ]);

        let totalIncome = 0;
        let totalExpense = 0;

        result.forEach((item) => {
          if (item._id === 'INCOME') totalIncome = item.totalAmount;
          if (item._id === 'EXPENSE') totalExpense = item.totalAmount;
        });

        return {
          totalIncome,
          totalExpense,
          balance: totalIncome - totalExpense,
        };
      },
    );
  }
}
