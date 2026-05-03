import { T } from '../../../t.const';
import { ConfigFormSection, ShortSyntaxConfig } from '../global-config.model';

export const SHORT_SYNTAX_FORM_CFG: ConfigFormSection<ShortSyntaxConfig> = {
  title: T.GCF.SHORT_SYNTAX.TITLE,
  key: 'shortSyntax',
  help: T.GCF.SHORT_SYNTAX.HELP,
  items: [
    {
      key: 'isEnableProject',
      type: 'checkbox',
      templateOptions: {
        label: T.GCF.SHORT_SYNTAX.IS_ENABLE_PROJECT,
      },
    },
    {
      key: 'isEnableTag',
      type: 'checkbox',
      templateOptions: {
        label: T.GCF.SHORT_SYNTAX.IS_ENABLE_TAG,
      },
    },
    {
      key: 'isEnableDue',
      type: 'checkbox',
      templateOptions: {
        label: T.GCF.SHORT_SYNTAX.IS_ENABLE_DUE,
      },
    },
    {
      key: 'urlBehavior',
      type: 'select',
      templateOptions: {
        label: T.GCF.SHORT_SYNTAX.URL_BEHAVIOR_LABEL,
        options: [
          {
            label: T.GCF.SHORT_SYNTAX.URL_BEHAVIOR_KEEP,
            value: 'keep',
          },
          {
            label: T.GCF.SHORT_SYNTAX.URL_BEHAVIOR_EXTRACT,
            value: 'extract',
          },
          {
            label: T.GCF.SHORT_SYNTAX.URL_BEHAVIOR_KEEP_AND_ATTACH,
            value: 'keep-and-attach',
          },
        ],
      },
    },
    {
      key: 'quickAddPreviewMode',
      type: 'select',
      templateOptions: {
        label: T.GCF.SHORT_SYNTAX.QUICK_ADD_PREVIEW_MODE_LABEL,
        options: [
          {
            label: T.GCF.SHORT_SYNTAX.QUICK_ADD_PREVIEW_MODE_SMART,
            value: 'smart',
          },
          {
            label: T.GCF.SHORT_SYNTAX.QUICK_ADD_PREVIEW_MODE_ALWAYS,
            value: 'always',
          },
          {
            label: T.GCF.SHORT_SYNTAX.QUICK_ADD_PREVIEW_MODE_OFF,
            value: 'off',
          },
        ],
      },
    },
    {
      key: 'isBlockQuickAddOnParserAmbiguity',
      type: 'checkbox',
      templateOptions: {
        label: T.GCF.SHORT_SYNTAX.IS_BLOCK_QUICK_ADD_ON_PARSER_AMBIGUITY,
        description:
          T.GCF.SHORT_SYNTAX.IS_BLOCK_QUICK_ADD_ON_PARSER_AMBIGUITY_DESCRIPTION,
      },
    },
  ],
};
