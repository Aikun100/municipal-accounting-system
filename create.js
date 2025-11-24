import fs from 'fs/promises';
import path from 'path';

const args = process.argv.slice(2);

if (args.length < 2) {
  console.log(`
🏢 Municipal Accounting System - Model & Controller Generator

Usage:
  npm run create:model <ModelName>
  npm run create:controller <ControllerName>

Examples:
  npm run create:model Vendor
  npm run create:controller budgetController

Note: Controller names are typically camelCase (e.g., budgetController, transactionController)
`);
  process.exit(0);
}

const type = args[0]; // 'model' or 'controller'
const name = args[1]; // e.g., 'Vendor' or 'budgetController'

// Ensure directories exist
const ensureDir = async (dir) => {
  try {
    await fs.access(dir);
  } catch {
    await fs.mkdir(dir, { recursive: true });
  }
};

// PascalCase for model names
const toPascalCase = (str) => {
  return str
    .replace(/[^a-zA-Z0-9]/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
};

// camelCase for controller names
const toCamelCase = (str) => {
  const pascal = toPascalCase(str);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
};

// Generate Model for Municipal Accounting
const createModel = async (modelName) => {
  const modelDir = path.join(process.cwd(), 'models');
  await ensureDir(modelDir);

  const pascalName = toPascalCase(modelName);
  const modelPath = path.join(modelDir, `${pascalName}.js`);

  let modelContent = `
import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

export const ${pascalName} = sequelize.define("${pascalName}", {
  // Add your model fields here
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.ENUM("active", "inactive"), defaultValue: "active" }
}, { 
  timestamps: true,
  tableName: "${pascalName.toLowerCase()}s"
});

export default ${pascalName};
  `.trim();

  await fs.writeFile(modelPath, modelContent);
  console.log(`✅ Municipal Accounting Model created: ${modelPath}`);
};

// Generate Express Controller for Municipal Accounting
const createController = async (controllerName) => {
  const controllerDir = path.join(process.cwd(), 'controllers');
  await ensureDir(controllerDir);

  const camelName = toCamelCase(controllerName);
  const pascalModelName = toPascalCase(camelName.replace(/controller$/, ''));
  const controllerPath = path.join(controllerDir, `${camelName}.js`);

  const controllerContent = `
/*
Municipal Accounting Controller - ${pascalModelName}
*/

export const list${pascalModelName}s = async (req, res) => {
  try {
    res.render("${camelName.replace(/controller$/, '')}/list", { 
      title: "${pascalModelName} Management" 
    });
  } catch (error) {
    console.error(error);
    req.flash("error_msg", "Error loading ${pascalModelName}s");
    res.redirect("/dashboard");
  }
};

export const add${pascalModelName}Page = async (req, res) => {
  res.render("${camelName.replace(/controller$/, '')}/add", { 
    title: "Add ${pascalModelName}" 
  });
};

export const add${pascalModelName} = async (req, res) => {
  try {
    // Add creation logic here
    req.flash("success_msg", "${pascalModelName} added successfully");
    res.redirect("/${camelName.replace(/controller$/, '')}s");
  } catch (error) {
    console.error(error);
    req.flash("error_msg", "Error adding ${pascalModelName}");
    res.redirect("/${camelName.replace(/controller$/, '')}s/add");
  }
};

export const edit${pascalModelName}Page = async (req, res) => {
  try {
    res.render("${camelName.replace(/controller$/, '')}/edit", { 
      title: "Edit ${pascalModelName}" 
    });
  } catch (error) {
    console.error(error);
    req.flash("error_msg", "Error loading ${pascalModelName}");
    res.redirect("/${camelName.replace(/controller$/, '')}s");
  }
};

export const update${pascalModelName} = async (req, res) => {
  try {
    // Add update logic here
    req.flash("success_msg", "${pascalModelName} updated successfully");
    res.redirect("/${camelName.replace(/controller$/, '')}s");
  } catch (error) {
    console.error(error);
    req.flash("error_msg", "Error updating ${pascalModelName}");
    res.redirect("/${camelName.replace(/controller$/, '')}s/edit/" + req.params.id);
  }
};

export const delete${pascalModelName} = async (req, res) => {
  try {
    // Add deletion logic here
    req.flash("success_msg", "${pascalModelName} deleted successfully");
    res.redirect("/${camelName.replace(/controller$/, '')}s");
  } catch (error) {
    console.error(error);
    req.flash("error_msg", "Error deleting ${pascalModelName}");
    res.redirect("/${camelName.replace(/controller$/, '')}s");
  }
};
`.trim();

  await fs.writeFile(controllerPath, controllerContent);
  console.log(`✅ Municipal Accounting Controller created: ${controllerPath}`);
};

// Run based on type
(async () => {
  try {
    if (type === 'model') {
      await createModel(name);
    } else if (type === 'controller') {
      await createController(name);
    } else {
      console.error('❌ Unknown type. Use "model" or "controller".');
      process.exit(1);
    }
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
})();