import Handlebars from 'handlebars';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

// Cache for compiled templates
const templateCache = new Map<string, HandlebarsTemplateDelegate>();

/**
 * Initialize Handlebars with helpers and partials
 */
export function initHandlebars() {
  // Register all partials
  registerPartials();
  
  // Register custom helpers
  registerHelpers();
  
  return Handlebars;
}

/**
 * Register all partials from the partials directory
 */
function registerPartials() {
  const partialsDir = join(process.cwd(), 'templates', 'partials');
  
  try {
    const files = readdirSync(partialsDir);
    
    files.forEach(file => {
      if (file.endsWith('.hbs')) {
        const name = file.replace('.hbs', '');
        const content = readFileSync(join(partialsDir, file), 'utf-8');
        Handlebars.registerPartial(name, content);
      }
    });
  } catch (error) {
    console.warn('Partials directory not found or empty');
  }
}

/**
 * Register custom Handlebars helpers
 */
function registerHelpers() {
  // Conditional helper for checking equality
  Handlebars.registerHelper('eq', function(a, b) {
    return a === b;
  });
  
  // Check if path is active
  Handlebars.registerHelper('isActive', function(currentPath: string, itemPath: string) {
    if (itemPath === '/') {
      return currentPath === '/';
    }
    return currentPath === itemPath || currentPath.startsWith(itemPath);
  });
  
  // JSON stringify helper
  Handlebars.registerHelper('json', function(context) {
    return JSON.stringify(context);
  });
  
  // Join array with separator
  Handlebars.registerHelper('join', function(array: any[], separator: string) {
    return array?.join(separator) || '';
  });
  
  // Format date helper
  Handlebars.registerHelper('formatDate', function(date: Date | string) {
    if (!date) return '';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString();
  });
  
  // Conditional class helper
  Handlebars.registerHelper('classIf', function(condition: boolean, trueClass: string, falseClass: string = '') {
    return condition ? trueClass : falseClass;
  });
  
  // Default value helper
  Handlebars.registerHelper('default', function(value: any, defaultValue: any) {
    return value || defaultValue;
  });
}

/**
 * Load and compile a template
 */
export function loadTemplate(templatePath: string): HandlebarsTemplateDelegate {
  // Check cache first
  if (templateCache.has(templatePath)) {
    return templateCache.get(templatePath)!;
  }
  
  const fullPath = join(process.cwd(), 'templates', templatePath);
  const templateContent = readFileSync(fullPath, 'utf-8');
  const compiled = Handlebars.compile(templateContent);
  
  // Cache the compiled template
  templateCache.set(templatePath, compiled);
  
  return compiled;
}

/**
 * Render a template with data
 */
export function renderTemplate(templatePath: string, data: any = {}): string {
  const template = loadTemplate(templatePath);
  return template(data);
}

/**
 * Clear template cache (useful for development)
 */
export function clearTemplateCache() {
  templateCache.clear();
}

// Initialize Handlebars on module load
initHandlebars();