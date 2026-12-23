import {
  SiBootstrap, SiCss, SiDjango, SiDocker, SiExpress, SiGit, SiGithub, SiGithubactions, SiHtml5,
  SiJavascript, SiJsonwebtokens, SiMongodb, SiMysql, SiNodedotjs, SiPostgresql, SiPython, SiReact,
  SiRedis, SiRedux, SiRender, SiSocketdotio, SiTailwindcss, SiVercel,
} from 'react-icons/si';
import { FaAws, FaCloud, FaCode, FaDatabase, FaDisplay, FaPlug, FaServer } from 'react-icons/fa6';

const icons = {
  // categories
  languages: FaCode, backend: FaServer, frontend: FaDisplay, databases: FaDatabase, cloudandtools: FaCloud,
  // skills
  python: SiPython, javascript: SiJavascript, sql: FaDatabase,
  django: SiDjango, djangorestframework: SiDjango, nodejs: SiNodedotjs, expressjs: SiExpress,
  restapis: FaPlug, jwt: SiJsonwebtokens, socketio: SiSocketdotio,
  reactjs: SiReact, react: SiReact, redux: SiRedux, tailwindcss: SiTailwindcss,
  bootstrap: SiBootstrap, html5: SiHtml5, css3: SiCss,
  postgresql: SiPostgresql, mongodb: SiMongodb, mysql: SiMysql, redis: SiRedis,
  aws: FaAws, docker: SiDocker, cicd: SiGithubactions, render: SiRender, vercel: SiVercel,
  git: SiGit, github: SiGithub,
};

// "AWS (EC2, S3)" becomes "aws", "Node.js" becomes "nodejs"
const key = (name) => name.replace(/\(.*?\)/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

export default function SkillIcon({ name, className = '' }) {
  const Icon = icons[key(name)] ?? FaCode;
  return <Icon aria-hidden="true" className={`shrink-0 ${className}`} />;
}