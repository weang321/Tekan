module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./src'],
          alias: {
            '@': './src',
            '@config': './src/config',
            '@types': './src/types',
            '@constants': './src/constants',
            '@utils': './src/utils',
            '@services': './src/services',
            '@context': './src/context',
            '@navigation': './src/navigation',
            '@components': './src/components',
            '@screens': './src/screens',
          },
        },
      ],
      'react-native-reanimated/plugin',
    ],
  };
};
