import { FieldType } from '../../application/enums/field-type.enum';

export interface ProspectFieldProps {
  _id?: string;
  name: string;
  label?: string;
  type: FieldType;
}
