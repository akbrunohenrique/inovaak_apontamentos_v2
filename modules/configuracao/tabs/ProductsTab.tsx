import React, { useState, useEffect } from 'react';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { getProducts, addProduct, updateProduct, deleteProduct, Product } from '../../../services/configService';
import { Trash2, Plus, Package, Pencil, X } from 'lucide-react';
import { ConfirmModal } from '../../../components/ConfirmModal';

export const ProductsTab = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [newProduct, setNewProduct] = useState({
    name: '',
    sku: '',
    line: '',
    category: '',
    moldParts: ''
  });
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!newProduct.name.trim()) return;
    try {
      if (productToEdit) {
        const updated = await updateProduct(productToEdit.id, {
          name: newProduct.name.trim(),
          sku: newProduct.sku.trim(),
          line: newProduct.line.trim(),
          category: newProduct.category.trim(),
          moldParts: newProduct.moldParts.trim()
        });
        setProducts(products.map(p => p.id === productToEdit.id ? updated : p));
        setProductToEdit(null);
      } else {
        const added = await addProduct(
          newProduct.name.trim(),
          newProduct.sku.trim(),
          newProduct.line.trim(),
          newProduct.category.trim(),
          newProduct.moldParts.trim()
        );
        setProducts([...products, added]);
      }
      setNewProduct({
        name: '',
        sku: '',
        line: '',
        category: '',
        moldParts: ''
      });
    } catch (error) {
      console.error('Failed to save product', error);
    }
  };

  const handleDelete = async () => {
    if (!productToDelete) return;
    try {
      await deleteProduct(productToDelete.id);
      setProducts(products.filter(p => p.id !== productToDelete.id));
      setProductToDelete(null);
    } catch (error) {
      console.error('Failed to delete product', error);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500 dark:text-slate-400">Carregando produtos...</div>;

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-brand-500/10 rounded-xl text-brand-500">
          <Package size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white">Gerenciar Produtos</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Cadastre os produtos padrão para padronizar a entrada de dados.</p>
        </div>
      </div>

      <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:border-slate-700 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <Input
              label="Nome do Produto"
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              placeholder="Ex: Camiseta Básica, Regata, Polo..."
              className="mb-0"
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            />
          </div>
          <div>
            <Input
              label="SKU"
              value={newProduct.sku}
              onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
              placeholder="Ex: CAM-001"
              className="mb-0"
            />
          </div>
          <div>
            <Input
              label="Linha"
              value={newProduct.line}
              onChange={(e) => setNewProduct({ ...newProduct, line: e.target.value })}
              placeholder="Ex: Verão 2024"
              className="mb-0"
            />
          </div>
          <div>
            <Input
              label="Categoria"
              value={newProduct.category}
              onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
              placeholder="Ex: Masculino"
              className="mb-0"
            />
          </div>
          <div>
            <Input
              label="Partes do Molde"
              value={newProduct.moldParts}
              onChange={(e) => setNewProduct({ ...newProduct, moldParts: e.target.value })}
              placeholder="Ex: Frente, Costas, Manga"
              className="mb-0"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button onClick={handleAdd} className={`h-[42px] px-6 font-bold flex items-center gap-2 ${productToEdit ? 'bg-orange-500 hover:bg-orange-600 text-white' : ''}`}>
            {productToEdit ? 'Salvar Edição' : <><Plus size={18} strokeWidth={3} /> Adicionar Produto</>}
          </Button>
          {productToEdit && (
            <Button variant="outline" onClick={() => { setProductToEdit(null); setNewProduct({ name: '', sku: '', line: '', category: '', moldParts: '' }); }} className="h-[42px] px-4">
              <X size={20} />
            </Button>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-100/50 border-b border-slate-200 dark:border-slate-800 dark:border-slate-700">
                <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Produto</th>
                <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">SKU</th>
                <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Linha</th>
                <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Categoria</th>
                <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Partes Molde</th>
                <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400 italic">Nenhum produto cadastrado.</td>
                </tr>
              ) : (
                products.map(product => (
                  <tr key={product.id} className="hover:bg-slate-50 dark:hover:bg-slate-950 dark:hover:bg-slate-700/50 transition-colors group">
                    <td className="p-4 font-bold text-slate-700 dark:text-slate-300 dark:text-slate-200">{product.name}</td>
                    <td className="p-4 text-sm text-slate-500 dark:text-slate-400">{product.sku || '-'}</td>
                    <td className="p-4 text-sm text-slate-500 dark:text-slate-400">{product.line || '-'}</td>
                    <td className="p-4 text-sm text-slate-500 dark:text-slate-400">{product.category || '-'}</td>
                    <td className="p-4 text-sm text-slate-500 dark:text-slate-400">{product.moldParts || '-'}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button aria-label="Editar" onClick={() => { setProductToEdit(product); setNewProduct({ name: product.name, sku: product.sku || '', line: product.line || '', category: product.category || '', moldParts: product.moldParts || '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center justify-center w-8 h-8 text-slate-400 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-slate-200 rounded-lg transition-colors border border-transparent hover:border-brand-200">
                          <Pencil size={15} />
                        </button>
                        <button aria-label="Remover" onClick={() => setProductToDelete(product)} className="flex items-center justify-center w-8 h-8 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-slate-200 rounded-lg transition-colors border border-transparent hover:border-red-200">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!productToDelete}
        onCancel={() => setProductToDelete(null)}
        onConfirm={handleDelete}
        title="Excluir Produto"
        message={`Tem certeza que deseja excluir o produto "${productToDelete?.name}"?`}
        confirmText="Excluir"
        cancelText="Cancelar"
      />
    </div>
  );
};
