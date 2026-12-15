import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class QueryTransactionDto {
  @IsOptional()
  @IsIn(['income', 'expense'])
  type?: 'income' | 'expense';

  @IsOptional()
  @IsString()
  @MaxLength(60)
  category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
