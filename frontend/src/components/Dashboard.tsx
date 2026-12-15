import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  createTransaction,
  deleteTransaction,
  getTransactions,
  updateTransaction,
} from '../api/client';
import type {
  Transaction,
  TransactionPayload,
  TransactionSummary,
  TransactionType,
  User,
} from '../types';
import { TransactionModal } from './TransactionModal';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

const formatRupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);

const formatDate = (dateStr: string) =>
  new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateStr));

export function Dashboard({ user, onLogout }: DashboardProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<TransactionSummary>({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    count: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [typeFilter, setTypeFilter] = useState<TransactionType | ''>('');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTransactions({
        type: typeFilter,
        search,
      });
      setTransactions(data.items);
      setSummary(data.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data transaksi');
    } finally {
      setLoading(false);
    }
  }, [typeFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchTransactions();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchTransactions]);

  const handleSave = async (payload: TransactionPayload, editingId?: string) => {
    if (editingId) {
      await updateTransaction(editingId, payload);
    } else {
      await createTransaction(payload);
    }
    await fetchTransactions();
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteTransaction(id);
      await fetchTransactions();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus transaksi');
    } finally {
      setDeletingId(null);
    }
  };

  const openCreateModal = () => {
    setEditingTx(null);
    setModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setModalOpen(true);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-brand">
            <div className="brand-icon small">
              <Wallet size={20} />
            </div>
            <div>
              <span className="brand-title">DompetKu</span>
              <span className="brand-sub">Financial Tracker</span>
            </div>
          </div>

          <div className="topbar-user">
            <div className="user-pill">
              <span className="user-avatar">{user.name.charAt(0).toUpperCase()}</span>
              <div className="user-meta">
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </div>
            </div>
            <button type="button" className="btn-logout" onClick={onLogout}>
              <LogOut size={16} />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <section className="summary-grid">
          <article className="summary-card balance">
            <div className="summary-label">
              <span>Saldo Bersih</span>
              <Wallet size={18} />
            </div>
            <p className="summary-value">{formatRupiah(summary.balance)}</p>
            <span className="summary-hint">{summary.count} total transaksi</span>
          </article>

          <article className="summary-card income">
            <div className="summary-label">
              <span>Total Pemasukan</span>
              <ArrowDownLeft size={18} />
            </div>
            <p className="summary-value">{formatRupiah(summary.totalIncome)}</p>
            <span className="summary-hint">Akumulasi dana masuk</span>
          </article>

          <article className="summary-card expense">
            <div className="summary-label">
              <span>Total Pengeluaran</span>
              <ArrowUpRight size={18} />
            </div>
            <p className="summary-value">{formatRupiah(summary.totalExpense)}</p>
            <span className="summary-hint">Akumulasi dana keluar</span>
          </article>
        </section>

        <section className="panel">
          <div className="toolbar">
            <div className="toolbar-filters">
              <div className="search-box">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Cari judul atau kategori..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="filter-pills">
                <button
                  type="button"
                  className={`pill ${typeFilter === '' ? 'active' : ''}`}
                  onClick={() => setTypeFilter('')}
                >
                  Semua
                </button>
                <button
                  type="button"
                  className={`pill ${typeFilter === 'income' ? 'active' : ''}`}
                  onClick={() => setTypeFilter('income')}
                >
                  Pemasukan
                </button>
                <button
                  type="button"
                  className={`pill ${typeFilter === 'expense' ? 'active' : ''}`}
                  onClick={() => setTypeFilter('expense')}
                >
                  Pengeluaran
                </button>
              </div>
            </div>

            <button type="button" className="btn-primary" onClick={openCreateModal}>
              <Plus size={16} />
              <span>Tambah Transaksi</span>
            </button>
          </div>

          {error && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <div className="empty-state">Memuat daftar transaksi...</div>
          ) : transactions.length === 0 ? (
            <div className="empty-state">
              <p>Belum ada transaksi yang sesuai.</p>
              <button type="button" className="btn-secondary" onClick={openCreateModal}>
                Catat Transaksi Pertama
              </button>
            </div>
          ) : (
            <div className="tx-list">
              {transactions.map((tx) => (
                <div key={tx.id} className="tx-item">
                  <div className="tx-left">
                    <div className={`tx-badge ${tx.type}`}>
                      {tx.type === 'income' ? (
                        <ArrowDownLeft size={18} />
                      ) : (
                        <ArrowUpRight size={18} />
                      )}
                    </div>
                    <div className="tx-info">
                      <div className="tx-title-row">
                        <strong>{tx.title}</strong>
                        <span className="tx-category">{tx.category}</span>
                      </div>
                      <div className="tx-sub-row">
                        <span>{formatDate(tx.date)}</span>
                        {tx.notes && <span className="tx-notes">• {tx.notes}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="tx-right">
                    <span className={`tx-amount ${tx.type}`}>
                      {tx.type === 'income' ? '+' : '-'} {formatRupiah(tx.amount)}
                    </span>
                    <div className="tx-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => openEditModal(tx)}
                        aria-label={`Edit ${tx.title}`}
                        title="Edit"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        onClick={() => handleDelete(tx.id)}
                        disabled={deletingId === tx.id}
                        aria-label={`Hapus ${tx.title}`}
                        title="Hapus"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <TransactionModal
        isOpen={modalOpen}
        editingTransaction={editingTx}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
}
