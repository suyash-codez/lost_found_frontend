import React, { useEffect, useState } from 'react';
import apiClient from '../lib/apiClient';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Shield, Check, X, RotateCcw, Eye, Video, Image as ImageIcon } from 'lucide-react';
import { formatClaim, formatMediaList } from '../lib/formatters';

const AdminPanel = () => {
  const { token } = useAuth();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [galleryModal, setGalleryModal] = useState({
    open: false,
    loading: false,
    claim: null,
    media: [],
  });

  const fetchClaims = async () => {
    try {
      const response = await apiClient.get('/api/claims/admin', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = response.data?.data?.claims ?? [];
      setClaims(payload.map(formatClaim));
    } catch (error) {
      console.error('Error fetching claims:', error);
      toast.error('Failed to load claims');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, [token]);

  const updateClaimStatus = async (claimId, status) => {
    try {
      await apiClient.put(
        `/api/claims/${claimId}/verify`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const label = status.charAt(0).toUpperCase() + status.slice(1);
      toast.success(`Claim ${label.toLowerCase()} successfully!`);
      fetchClaims();
    } catch (error) {
      toast.error('Failed to update claim status');
    }
  };

  const openGallery = async (claim) => {
    setGalleryModal({
      open: true,
      loading: true,
      claim,
      media: [],
    });

    try {
      const response = await apiClient.get(
        `/api/claims/${claim.id}/media`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = response.data?.data || {};
      const claimMedia = formatMediaList(
        (data.claim?.claim_media || []).map((media) => ({
          ...media,
          source: 'claim',
        }))
      );
      const itemMedia = formatMediaList(
        (data.item?.media || data.claim?.item_media || []).map((media) => ({
          ...media,
          source: 'item',
        }))
      );
      const secureMedia = [...claimMedia, ...itemMedia];
      setGalleryModal((prev) => ({
        ...prev,
        loading: false,
        media: secureMedia,
      }));
    } catch (error) {
      console.error('Error loading media:', error);
      toast.error('Unable to load claim media');
      setGalleryModal({ open: false, loading: false, claim: null, media: [] });
    }
  };

  const closeGallery = () => {
    setGalleryModal({ open: false, loading: false, claim: null, media: [] });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <Shield className="w-8 h-8 text-purple-600" />
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800" data-testid="admin-panel-title">Admin Panel</h1>
        </div>
        <p className="text-base text-slate-600">Manage and verify item claims</p>
      </div>

      {claims.length > 0 ? (
        <div className="glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Item</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Claimant</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Description</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Contact</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Proof</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {claims.map((claim) => (
                  <tr key={claim.id} className="hover:bg-slate-50 transition-colors" data-testid={`admin-claim-${claim.id}`}>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        {claim.media && claim.media.length > 0 ? (
                          <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-200">
                            <img
                              src={claim.media[0].previewUrl}
                              alt={claim.item_title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                        )}
                        <span className="font-medium text-slate-800">{claim.item_title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-slate-800">{claim.claimer_name}</p>
                        <p className="text-sm text-slate-500">{claim.claimer_email || 'N/A'}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-600 max-w-xs truncate">{claim.description || 'No description provided.'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-600">{claim.contact || 'Not provided'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`badge ${claim.status === 'pending' ? 'badge-pending' : claim.status === 'verified' ? 'badge-verified' : claim.status === 'returned' ? 'badge-returned' : 'badge-lost'}`}>
                        {claim.statusLabel}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openGallery(claim)}
                          className="inline-flex items-center px-3 py-1.5 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-700 transition-colors"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Review Proof
                        </button>
                        {claim.media?.some((media) => media.type === 'video') && (
                          <span className="inline-flex items-center px-2.5 py-1 text-xs font-semibold bg-purple-100 text-purple-600 rounded-full">
                            <Video className="w-3 h-3 mr-1" />
                            Video
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {claim.status === 'pending' && (
                          <>
                            <button
                              onClick={() => updateClaimStatus(claim.id, 'verified')}
                              className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors"
                              title="Verify"
                              data-testid="verify-claim-btn"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => updateClaimStatus(claim.id, 'rejected')}
                              className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                              title="Reject"
                              data-testid="reject-claim-btn"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {claim.status === 'verified' && (
                          <button
                            onClick={() => updateClaimStatus(claim.id, 'returned')}
                            className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                            title="Mark as Returned"
                            data-testid="return-claim-btn"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-16">
          <Shield className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-slate-800 mb-2">No claims to review</h3>
          <p className="text-slate-600">All claims have been processed.</p>
        </div>
      )}

      {galleryModal.open && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Claim Media Review</h2>
                <p className="text-sm text-slate-500">
                  Only admins can view the original, unblurred media files submitted for this claim.
                </p>
              </div>
              <button
                onClick={closeGallery}
                className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {galleryModal.claim && (
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
                      Claimant
                    </p>
                    <p className="text-base font-semibold text-slate-800">
                      {galleryModal.claim.claimer_name}{' '}
                      <span className="text-sm font-normal text-slate-500">
                        ({galleryModal.claim.claimer_email || 'No email'})
                      </span>
                    </p>
                  </div>
                  <div className="text-sm text-slate-500">
                    <span className="font-semibold text-slate-700">Status:</span>{' '}
                    {galleryModal.claim.statusLabel}
                  </div>
                </div>
              )}
              {galleryModal.loading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
              ) : galleryModal.media.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {galleryModal.media.map((media) => (
                    <div
                      key={media.id}
                      className="border border-slate-200 rounded-xl overflow-hidden shadow-sm"
                    >
                      <div className="bg-slate-100">
                        {media.type === 'video' ? (
                          <video src={media.url} controls className="w-full h-60 object-cover" />
                        ) : (
                          <img src={media.url} alt="Claim proof" className="w-full h-60 object-cover" />
                        )}
                      </div>
                      <div className="px-4 py-3 flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-700 capitalize">
                          {media.type}
                        </span>
                        <div className="flex items-center gap-2">
                          {media.source === 'claim' && (
                            <span className="inline-flex px-2 py-1 text-xs font-semibold bg-indigo-100 text-indigo-600 rounded-full uppercase tracking-wide">
                              Claim Proof
                            </span>
                          )}
                          {media.source === 'item' && (
                            <span className="inline-flex px-2 py-1 text-xs font-semibold bg-slate-100 text-slate-600 rounded-full uppercase tracking-wide">
                              Item Media
                            </span>
                          )}
                          {media.isPrimary && (
                            <span className="inline-flex px-2 py-1 text-xs font-semibold bg-blue-500 text-white rounded-full uppercase">
                              Primary
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <Video className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">
                    No media uploaded for this claim. Ask the finder to provide visual proof.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;