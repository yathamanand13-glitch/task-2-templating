import { defineConfig } from 'vite';
import fs from 'fs';
import path from 'path';
import handlebars from 'handlebars';

function compileTemplates() {
  return {
    name: 'compile-handlebars',

    buildStart() {
      const templatesDir = path.resolve(__dirname, 'src/templates');
      const partialsDir = path.resolve(__dirname, 'src/templates/partials');
      const distDir = path.resolve(__dirname, 'dist');

      // 🔥 Step 1: Clear dist folder
      if (fs.existsSync(distDir)) {
        fs.rmSync(distDir, { recursive: true, force: true });
      }
      fs.mkdirSync(distDir, { recursive: true });

      // 🔥 Step 2: Register partials FIRST
      if (fs.existsSync(partialsDir)) {
        const partialFiles = fs.readdirSync(partialsDir);

        partialFiles.forEach(file => {
          const name = file.replace('.hbs', '');
          const content = fs.readFileSync(
            path.join(partialsDir, file),
            'utf-8'
          );
          handlebars.registerPartial(name, content);
        });
      }

      // 🔥 Step 3: Compile templates
      const files = fs.readdirSync(templatesDir);

      files.forEach(file => {
        if (file.endsWith('.hbs') && file !== 'layout.hbs') {

          const content = fs.readFileSync(
            path.join(templatesDir, file),
            'utf-8'
          );

          const template = handlebars.compile(content);
          const html = template({});

          const outputFile = file.replace('.hbs', '.html');

          fs.writeFileSync(
            path.join(distDir, outputFile),
            html,
            'utf-8'
          );
        }
      });

      // 🔥 Step 4: Copy CSS
      const cssSrc = path.resolve(__dirname, 'src/assets/css/style.css');
      const cssDestDir = path.resolve(distDir, 'assets/css');

      fs.mkdirSync(cssDestDir, { recursive: true });

      if (fs.existsSync(cssSrc)) {
        fs.copyFileSync(
          cssSrc,
          path.join(cssDestDir, 'style.css')
        );
      }
    }
  };
}

export default defineConfig({
  plugins: [compileTemplates()],
  build: {
    emptyOutDir: false
  }
});