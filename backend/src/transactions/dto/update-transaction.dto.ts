import {
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateTransactionDto {
  @IsOptional()
  @IsString()
  @MaxLength(120, { message: 'Judul maksimal 120 karakter' })
  title?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Nominal harus berupa angka' })
  @IsPositive({ message: 'Nominal harus lebih dari 0' })
  amount?: number;

  @IsOptional()
  @IsIn(['income', 'expense'], { message: 'Tipe harus income atau expense' })
  type?: 'income' | 'expense';

  @IsOptional()
  @IsString()
  @MaxLength(60, { message: 'Kategori maksimal 60 karakter' })
  category?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Format tanggal tidak valid (YYYY-MM-DD)' })
  date?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Catatan maksimal 500 karakter' })
  notes?: string;
}
