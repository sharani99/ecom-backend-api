import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AuthGuard } from 'src/auth/guard/auth.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/generated/prisma/enums';

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post('admin')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  createProduct(@Body() dto: CreateProductDto) {
    return this.productService.createProduct(dto);
  }

  @Get()
  findAllProducts() {
    return this.productService.findAllProducts();
  }

  @Get(':productId')
  findOneProduct(@Param('productId', ParseIntPipe) productId: number) {
    return this.productService.findOneProduct(productId);
  }

  @Patch('admin/:productId')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  updateProduct(
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productService.updateProduct(productId, dto);
  }

  @Delete('admin/:productId')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  deleteProduct(@Param('productId', ParseIntPipe) productId: number) {
    return this.productService.deleteProduct(productId);
  }
}
