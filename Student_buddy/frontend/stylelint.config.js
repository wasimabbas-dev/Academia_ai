export default {
  extends: ['stylelint-config-recommended'],
  plugins: [],
  rules: {
    'at-rule-no-unknown': [
      true,
      {
        ignoreAtRules: ['apply', 'tailwind', 'layer', 'variants'],
      },
    ],
    'at-rule-prelude-no-invalid': null,
    'at-rule-no-vendor-prefix': null,
    'property-no-vendor-prefix': null,
    'selector-no-vendor-prefix': null,
    'value-no-vendor-prefix': null,
    'no-descending-specificity': null,
  },
};
