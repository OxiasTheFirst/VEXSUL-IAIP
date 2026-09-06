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
  findMe(@CurrentUser() user: any) {
    return this.companiesService.findOne(user.companyId);
  }

  @Patch('me')
  updateMe(@CurrentUser() user: any, @Body() updateCompanyDto: UpdateCompanyDto) {
    return this.companiesService.update(user.companyId, updateCompanyDto);
  }
}
