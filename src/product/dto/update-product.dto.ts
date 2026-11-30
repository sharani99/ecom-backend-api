import { PartialType } from '@nestjs/swagger';
import { CreateProductDto } from './create-product.dto';
import { IsBoolean, IsInt, IsNumber, IsOptional, IsPositive, IsString, MinLength } from 'class-validator';

export class UpdateProductDto {
      @IsString()
      @MinLength(3)
      title?: string;
    
      @IsString()
      @MinLength(10)
      description?: string;
    
      @IsNumber({ maxDecimalPlaces: 2 })
      @IsPositive()
      basePrice?: number;
    
      @IsInt()
      @IsPositive()
      categoryId?: number;
    
      @IsBoolean()
      @IsOptional()
      isActive?: boolean;
}
