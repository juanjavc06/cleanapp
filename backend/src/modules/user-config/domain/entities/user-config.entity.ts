import { UserConfigProps, IdentityDoc, AccountData } from '../interfaces/user-config-props.interface'

export class UserConfig {
  constructor(
    public _id: string,
    public userId: string,
    public identityDocs: IdentityDoc[] | undefined,
    public account: AccountData | undefined,
    public verified: boolean,
  ) {}

  static create(props: UserConfigProps): UserConfig {
    return new UserConfig(
      props._id!,
      props.userId,
      props.identityDocs,
      props.account,
      props.verified ?? false,
    )
  }
}
