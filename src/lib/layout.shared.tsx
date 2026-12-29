import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import logo from '@/assets/elymono-elysia-fox-avatar.jpg';
import { appName, gitConfig } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="inline-flex items-center gap-2 font-semibold">
          <img src={logo} alt="" className="size-6 rounded-full" />
          {appName}
        </span>
      ),
    },
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
