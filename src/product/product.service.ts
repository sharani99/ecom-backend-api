import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import slugify from 'slugify';

@Injectable()
export class ProductService {
  constructor(private readonly prisma: PrismaService) {}

  async createProduct(dto: CreateProductDto) {
    const { description, basePrice, categoryId, isActive } = dto;
    const title = dto.title.trim();
    const category = await this.prisma.category.findUnique({
      where: {
        id: categoryId,
      },
    });
    if (!category) {
      throw new NotFoundException('Kategori bulunmadı');
    }

    const slug = slugify(title, {
      lower: true,
      strict: true,
      locale: 'tr',
    });

    if (!slug) {
      throw new BadRequestException('Geçersiz ürün adı');
    }

    const slugfind = await this.prisma.product.findUnique({
      where: {
        slug,
      },
    });

    if (slugfind) {
      throw new ConflictException('aynı slug mevcuttur');
    }

    const product = await this.prisma.product.create({
      data: {
        title,
        slug,
        description,
        basePrice,
        isActive,
        category: {
          connect: {
            id: categoryId,
          },
        },
      },
    });
    return product;
  }

  async findAllProducts(
    page: number,
    limit: number,
    search?: string,
    categoryId?: number,
    minPrice?: number,
    maxPrice?: number,
  ) {
    const where = {
      ...(search !== undefined && {
        slug: {
          contains: search,
          mode: 'insensitive' as const,
        },
      }),
      ...(categoryId !== undefined && { categoryId }),

      ...(minPrice !== undefined || maxPrice !== undefined
        ? {
            basePrice: {
              ...(minPrice !== undefined && { gte: minPrice }),
              ...(maxPrice !== undefined && { lte: maxPrice }),
            },
          }
        : {}),
    };

    const products = await this.prisma.product.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        category: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const total = await this.prisma.product.count({
      where,
    });

    const totalPages = Math.ceil(total / limit);

    return { products, total, page, limit, totalPages };
  }

  async findOneProduct(productId: number) {
    const product = await this.prisma.product.findUnique({
      where: {
        id: productId,
      },
      include: {
        category: true,
      },
    });
    if (!product) {
      throw new NotFoundException('ürün bulunmadı');
    }
    return product;
  }

  async updateProduct(productId: number, dto: UpdateProductDto) {
    const { title, description, basePrice, categoryId, isActive } = dto;
    const titlee = title?.trim();
    const product = await this.prisma.product.findUnique({
      where: {
        id: productId,
      },
    });
    if (!product) {
      throw new NotFoundException('ürün bulunmadı');
    }

    let slug = product.slug;
    if (titlee !== undefined) {
      if (title !== undefined && titlee.length < 3) {
        throw new BadRequestException('Ürün adı en az 3 karakter olmalıdır');
      }
      slug = slugify(titlee, {
        lower: true,
        strict: true,
        locale: 'tr',
      });
      const slugold = await this.prisma.product.findUnique({
        where: {
          slug,
        },
      });

      if (slugold && slugold.id !== productId) {
        throw new ConflictException('Bu ürün adı zaten kullanılıyor');
      }
      if (!slug) {
        throw new BadRequestException('Geçersiz ürün adı');
      }
    }

    if (categoryId !== undefined) {
      const category = await this.prisma.category.findUnique({
        where: { id: categoryId },
      });

      if (!category) {
        throw new NotFoundException('Kategori bulunamadı');
      }
    }

    return await this.prisma.product.update({
      where: {
        id: productId,
      },
      data: {
        title,
        description,
        basePrice,
        categoryId,
        isActive,
        slug,
      },
    });
  }

  async deleteProduct(productId: number) {
    const product = await this.prisma.product.findUnique({
      where: {
        id: productId,
      },
      include: {
        _count: {
          select: {
            images: true,
            variants: true,
            reviews: true,
          },
        },
      },
    });
    if (!product) {
      throw new NotFoundException('ürün bulunmadı');
    }

    if (
      product._count.images > 0 ||
      product._count.variants > 0 ||
      product._count.reviews > 0
    ) {
      throw new BadRequestException(
        'Ürüne bağlı görsel, varyant veya yorum bulunduğu için silinemez',
      );
    }
    await this.prisma.product.delete({
      where: {
        id: productId,
      },
    });

    return { message: 'ürün başarıyla silindi' };
  }
}
