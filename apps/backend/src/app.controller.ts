import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('Store')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('store-name')
  @ApiOperation({ summary: 'Get the store display name' })
  @ApiOkResponse({
    description: 'Store display name',
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'The Tech Library' },
      },
      required: ['name'],
    },
  })
  getStoreName(): { name: string } {
    return this.appService.getStoreName();
  }
}
