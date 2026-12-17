import { expect, test } from '@playwright/test';

test('inclui conta pendente e recalcula o repasse sem perder o estado entre telas', async ({
  page,
}) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Ana & Bruno' }),
  ).toBeVisible();
  await expect(page.locator('.transfer-value')).toHaveText(/1\.200,00/);
  await page.getByRole('button', { name: 'Nova despesa' }).click();
  await page.getByLabel('Descrição', { exact: true }).fill('Conta de água');
  await page.getByLabel('Valor (R$)', { exact: true }).fill('100,00');
  await page.getByLabel('Vencimento', { exact: true }).fill('2026-11-22');
  await page.getByLabel('Quem pagou?', { exact: true }).selectOption('pending');
  await page.getByRole('button', { name: 'Adicionar despesa' }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.locator('.transfer-value')).toHaveText(/1\.130,00/);
  await expect(
    page.locator('dl').filter({hasText:'A pagar'}),
  ).toContainText(/100,00/);
  await page.getByRole('link', { name: 'Despesas', exact: true }).click();
  await expect(page.getByText('Conta de água', { exact: true })).toBeVisible();
  await page.getByLabel('Filtrar por categoria').selectOption('Moradia');
  await expect(
    page.getByText('Conta de água', { exact: true }),
  ).not.toBeVisible();
  await page.getByLabel('Filtrar por categoria').selectOption('Todas');
  await page.getByRole('button', { name: 'Excluir Conta de água' }).click();
  await expect(
    page.getByText('Conta de água', { exact: true }),
  ).not.toBeVisible();
  await page.getByRole('link', { name: 'Painel', exact: true }).click();
  await expect(page.locator('.transfer-value')).toHaveText(/1\.200,00/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test('altera regra e rendas e restaura o exemplo', async ({ page }) => {
  await page.goto('/ajustes');
  await page.getByRole('radio',{name:/Divisão igualitária/}).check();
  await page.getByRole('link', { name: 'Painel', exact: true }).click();
  await expect(page.locator('.transfer-value')).toHaveText(/2\.000,00/);
  await page.goto('/rendas');
  await page.getByLabel('Ana · renda líquida (R$)').fill('3.000,00');
  await page.getByLabel('Bruno · renda líquida (R$)').fill('7.000,00');
  await page.getByRole('button', { name: 'Atualizar rendas' }).click();
  await page.getByRole('link', { name: 'Painel', exact: true }).click();
  await expect(page.locator('.transfer-value')).toHaveText(/2\.800,00/);
  if(await page.getByText('Mais',{exact:true}).isVisible()) await page.getByText('Mais',{exact:true}).click();
  await page.getByRole('link', { name: 'Ajustes', exact: true }).click();
  await page.getByRole('button', { name: 'Restaurar exemplo' }).click();
  await page.getByRole('link', { name: 'Painel', exact: true }).click();
  await expect(page.locator('.transfer-value')).toHaveText(/1\.200,00/);
});

test('demonstração usa navegação, tema e gráfico do sistema sem autenticação', async ({page})=>{
  await page.goto('/');
  await expect(page.getByText('Sobra prevista do casal')).toBeVisible();
  await page.getByRole('button',{name:'Alterar tema'}).click();
  await page.getByRole('radio',{name:'Escuro',exact:true}).check();
  await expect(page.locator('html')).toHaveCSS('color-scheme','dark');
  await page.keyboard.press('Escape');
  if(await page.getByText('Mais',{exact:true}).isVisible()) await page.getByText('Mais',{exact:true}).click();
  await page.getByRole('link',{name:'Evolução',exact:true}).click();
  await page.getByRole('button',{name:'Tabela',exact:true}).click();
  await expect(page.getByRole('table')).toBeVisible();
  await page.getByRole('button',{name:'Abrir simulador'}).click();
  await expect(page.getByRole('slider')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('gerencia categorias e simula repasses sem conectar conta', async ({page})=>{
  await page.goto('/categorias');
  await page.getByRole('button',{name:'Nova categoria'}).click();
  await page.getByRole('dialog').getByLabel('Nome',{exact:true}).fill('Pets');
  await page.getByRole('button',{name:'Salvar categoria'}).click();
  await expect(page.getByRole('button',{name:'Editar Pets'})).toBeVisible();
  await page.getByRole('link',{name:'Despesas',exact:true}).click();
  await page.getByRole('button',{name:'Nova despesa'}).click();
  await expect(page.getByLabel('Categoria',{exact:true}).locator('option').filter({hasText:'Pets'})).toHaveCount(1);
  await page.keyboard.press('Escape');
  await page.getByRole('link',{name:'Repasses',exact:true}).click();
  await page.getByLabel('Valor enviado (R$)',{exact:true}).fill('200');
  await page.getByRole('button',{name:'Registrar envio realizado'}).click();
  await expect(page.locator('.transfer-value')).toContainText('1.200,00');
  await page.getByRole('button',{name:'Confirmar recebimento'}).click();
  await expect(page.locator('.transfer-value')).toContainText('1.000,00');
  await page.getByRole('link',{name:'Painel',exact:true}).click();
  await expect(page.locator('.transfer-value')).toContainText('1.000,00');
});

test('mantém menu de tema dentro da tela estreita e permite fechar pelo teclado', async ({page}) => {
  await page.setViewportSize({width:320,height:800});
  await page.goto('/');
  const trigger = page.getByRole('button',{name:'Alterar tema'});
  await trigger.click();
  const panel = page.getByRole('group',{name:'Aparência'});
  await expect(panel).toBeVisible();
  const bounds = await panel.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(320);
  await page.keyboard.press('Escape');
  await expect(panel).not.toBeVisible();
  await expect(trigger).toBeFocused();
});
