export interface GeneralSetting {
  id: number;
  category: string;
  settingKey: string;
  settingValue: string;
  description: string;
  encrypted: boolean;
  editable: boolean;
  deletable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SettingsCategory {
  category: string;
  settings: GeneralSetting[];
}
