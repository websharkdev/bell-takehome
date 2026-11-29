import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { API_PATHS, type StoreNameResponse } from '@bell/shared';
import { AppService } from './app.service';

@ApiTags('Store')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get(API_PATHS.storeName)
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
  getStoreName(): StoreNameResponse {
    return this.appService.getStoreName();
  }
}
