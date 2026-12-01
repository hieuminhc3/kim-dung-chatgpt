import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('png');
Config.setCodec('h264');
Config.setCrf(15);
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setSampleRate(48000);
Config.setOverwriteOutput(true);
