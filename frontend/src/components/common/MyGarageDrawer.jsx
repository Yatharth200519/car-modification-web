import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { buildsApi } from '../../services/api.js';
import { Warehouse, X, Trash2, ArrowRight, Share2, Check } from 'lucide-react';

export function MyGarageDrawer() {
  const { t } = useTranslation();
  const { isGarageDrawerOpen, setIsGarageDrawerOpen, loadBuild } = useCustomizer();
  const { user, isGuest } = useAuth();

  const [builds, setBuilds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    if (isGarageDrawerOpen && !isGuest && user) {
      loadMyBuilds();
    }
  }, [isGarageDrawerOpen, isGuest, user]);

  const loadMyBuilds = async () => {
    setLoading(true);
    try {
      const res = await buildsApi.getMyGarage();
      if (res.success && res.builds) {
        setBuilds(res.builds);
      }
    } catch (err) {
      console.warn('Failed to fetch garage builds:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyBuild = (build) => {
    loadBuild(build);
    setIsGarageDrawerOpen(false);
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await buildsApi.delete(id);
      setBuilds(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      console.error('Delete build error:', err);
    }
  };

  const handleCopyCode = (code, id, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!isGarageDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md h-full glass-card border-l border-white/10 shadow-2xl p-6 flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Warehouse className="w-5 h-5 text-tuner-neon" />
            <div>
              <h3 className="text-base font-bold text-white">My Cloud Garage</h3>
              <p className="text-[11px] text-slate-400">
                {isGuest ? 'Guest Tuner Account' : `${user?.name}'s Personal Showcase`}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsGarageDrawerOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Builds List */}
        <div className="flex-1 overflow-y-auto space-y-3">
          {isGuest ? (
            <div className="text-center py-12 px-4 space-y-3">
              <Warehouse className="w-10 h-10 text-slate-600 mx-auto" />
              <div className="text-sm font-semibold text-slate-300">Guest Mode Active</div>
              <p className="text-xs text-slate-500">
                You are currently exploring in Guest Test-Drive mode. Sign in or register to save and manage custom builds across your devices.
              </p>
            </div>
          ) : loading ? (
            <div className="text-center py-12 text-xs text-slate-500">
              Loading your cloud garage collection...
            </div>
          ) : builds.length === 0 ? (
            <div className="text-center py-12 px-4 space-y-2">
              <Warehouse className="w-10 h-10 text-slate-600 mx-auto" />
              <div className="text-sm font-semibold text-slate-300">Your Garage is Empty</div>
              <p className="text-xs text-slate-500">
                Customize any Indian car in the 3D studio and click "Save to Garage" to keep your dream build!
              </p>
            </div>
          ) : (
            builds.map(b => (
              <div
                key={b.id}
                onClick={() => handleApplyBuild(b)}
                className="p-3.5 rounded-2xl bg-carbon-900/70 border border-white/5 hover:border-tuner-neon/40 cursor-pointer transition-all hover:bg-carbon-900 group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-white group-hover:text-tuner-neon transition-colors">
                    {b.name}
                  </span>
                  <div className="flex items-center space-x-1 rtl:space-x-reverse">
                    <button
                      onClick={(e) => handleCopyCode(b.shareCode, b.id, e)}
                      className="p-1 rounded-md text-slate-400 hover:text-tuner-neon"
                      title="Copy Share Code"
                    >
                      {copiedId === b.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Share2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={(e) => handleDelete(b.id, e)}
                      className="p-1 rounded-md text-slate-400 hover:text-rose-400"
                      title="Remove from garage"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="font-semibold text-slate-300">{b.carName}</span>
                  <span className="font-mono bg-carbon-950 px-2 py-0.5 rounded-md border border-white/5 text-tuner-neon">
                    {b.shareCode}
                  </span>
                </div>

                {b.notes && (
                  <p className="text-[10px] text-slate-500 mt-2 truncate">
                    {b.notes}
                  </p>
                )}

                <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center justify-between text-[10px]">
                  <span className="text-slate-500">
                    {new Date(b.createdAt).toLocaleDateString()}
                  </span>
                  <span className="text-tuner-neon flex items-center space-x-1 rtl:space-x-reverse font-semibold">
                    <span>Load 3D</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
