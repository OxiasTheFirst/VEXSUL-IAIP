import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { CompaniesService } from './companies.service';
import { UpdateCompanyDto } from './dto/company.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Get('me')
  async findMe(@CurrentUser() user: any) {
    const data = await this.companiesService.findOne(user.companyId);
    return { data };
  }

  @Patch('me')
  async updateMe(@CurrentUser() user: any, @Body() updateCompanyDto: UpdateCompanyDto) {
    const data = await this.companiesService.update(user.companyId, updateCompanyDto);
    return { data };
  }

  @Get('me/sites')
  async getMySites(@CurrentUser() user: any) {
    const data = await this.companiesService.getSites(user.companyId);
    return { data };
  }
}
