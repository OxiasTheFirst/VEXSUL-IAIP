import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { UpdateCompanyDto } from './dto/company.dto';

@Injectable()
export class CompaniesService {
  constructor(private readonly prisma: PrismaService) {}

  async update(id: string, updateCompanyDto: UpdateCompanyDto) {
    const db = this.prisma.client as any;
    const company = await db.company.findUnique({
      where: { id },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return db.company.update({
      where: { id },
      data: updateCompanyDto,
    });
  }

  async findOne(id: string) {
    const db = this.prisma.client as any;
    const company = await db.company.findUnique({
      where: { id },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return company;
  }

  async getSites(companyId: string) {
    const db = this.prisma.client as any;
    return db.site.findMany({
      where: { companyId },
    });
  }
}
