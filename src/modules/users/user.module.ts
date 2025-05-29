

import { Module} from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose';


@Module({
    imports: [
        MongooseModule.forFeature([
            // {name: 'User', schema: UserSchema}
        ])   
    ],
    controllers: [],
    providers: [],
})
export class UsersModule {}