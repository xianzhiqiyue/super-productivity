import { ConfigFormSection, LocalizationConfig } from '../global-config.model';
import { LanguageCode, DateTimeLocales } from '../../../core/locale.constants';
import { T } from '../../../t.const';

export const LANGUAGE_SELECTION_FORM_FORM: ConfigFormSection<LocalizationConfig> = {
  title: T.GCF.LANG.TITLE,
  key: 'localization',
  items: [
    {
      key: 'lng',
      type: 'select',
      templateOptions: {
        label: T.GCF.LANG.LABEL,
        options: [{ label: T.GCF.LANG.ZH, value: LanguageCode.zh }],
      },
    },
    {
      key: 'firstDayOfWeek',
      type: 'select',
      templateOptions: {
        label: T.GCF.MISC.FIRST_DAY_OF_WEEK,
        options: [
          { label: 'System default', value: null },
          { label: T.F.TASK_REPEAT.F.SUNDAY, value: 0 },
          { label: T.F.TASK_REPEAT.F.MONDAY, value: 1 },
          { label: T.F.TASK_REPEAT.F.TUESDAY, value: 2 },
          { label: T.F.TASK_REPEAT.F.WEDNESDAY, value: 3 },
          { label: T.F.TASK_REPEAT.F.THURSDAY, value: 4 },
          { label: T.F.TASK_REPEAT.F.FRIDAY, value: 5 },
          { label: T.F.TASK_REPEAT.F.SATURDAY, value: 6 },
        ],
      },
    },
    {
      key: 'dateTimeLocale',
      type: 'select',
      templateOptions: {
        label: T.GCF.LANG.TIME_LOCALE,
        description: T.GCF.LANG.TIME_LOCALE_DESCRIPTION,
        options: [
          { label: T.GCF.LANG.TIME_LOCALE_AUTO, value: null },
          { label: T.GCF.LANG.TIME_LOCALE_ZH_CN, value: DateTimeLocales.zh_cn },
        ],
      },
    },
  ],
};
