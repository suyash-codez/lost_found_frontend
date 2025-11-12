import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Calendar, Phone, Video } from 'lucide-react';
import { formatClaim } from '../lib/formatters';
import apiClient from '../lib/apiClient';

const MyClaims = () => {
  const { user, token } = useAuth();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClaims = async () => {
      try {
        const response = await apiClient.get(`/api/claims/${user.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const payload = response.data?.data?.claims ?? [];
        setClaims(payload.map(formatClaim));
      } catch (error) {
        console.error('Error fetching claims:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchClaims();
    }
  }, [user, token]);

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-pending',
      verified: 'badge-verified',
      returned: 'badge-returned',
      rejected: 'badge-lost'
    };
    return badges[status] || 'badge-pending';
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
        <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4" data-testid="my-claims-title">My Claims</h1>
        <p className="text-base text-slate-600">Track the status of your item claims</p>
      </div>

      {claims.length > 0 ? (
        <div className="space-y-6">
          {claims.map((claim) => (
            <div key={claim.id} className="glass rounded-2xl p-6 hover:shadow-lg transition-shadow" data-testid={`claim-${claim.id}`}>
              <div className="flex flex-col md:flex-row gap-6">
                {claim.item_image_url && (
                  <div className="w-full md:w-48 h-48 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                    <img
                      src={claim.item_image_url}
                      alt={claim.item_title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-2xl font-bold text-slate-800">{claim.item_title}</h3>
                    <span className={`badge ${getStatusBadge(claim.status)}`} data-testid="claim-status">
                      {claim.statusLabel}
                    </span>
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    {claim.description && (
                      <p className="text-slate-600">{claim.description}</p>
                    )}
                    <div className="flex items-center text-slate-500 text-sm">
                      <Phone className="w-4 h-4 mr-2" />
                      <span>{claim.contact || 'No contact info provided'}</span>
                    </div>
                    <div className="flex items-center text-slate-500 text-sm">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span>
                        Claimed on{' '}
                        {claim.created_at
                          ? new Date(claim.created_at).toLocaleDateString()
                          : 'N/A'}
                      </span>
                    </div>
                  </div>

                  {(claim.claimMedia?.length || 0) > 0 && (
                    <div className="mt-4">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                        Your Submitted Proof
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {claim.claimMedia.map((media, index) => (
                          <div
                            key={media.id || index}
                            className="relative h-32 rounded-xl overflow-hidden border border-slate-200 bg-slate-100"
                          >
                            {media.type === 'video' ? (
                              <video src={media.previewUrl} className="w-full h-full object-cover" controls={false} />
                            ) : (
                              <img
                                src={media.previewUrl}
                                alt={`Claim proof ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            )}
                            {media.type === 'video' && (
                              <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center">
                                <Video className="w-6 h-6 text-white" />
                              </div>
                            )}
                            {media.isPrimary && (
                              <span className="absolute top-1 left-1 px-2 py-1 text-[10px] font-semibold bg-blue-500 text-white rounded-full uppercase">
                                Primary
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-2">
                        These files are visible only to you and the admin team while your claim is processed.
                      </p>
                    </div>
                  )}
                  {(claim.itemMedia?.length || 0) > 0 && (
                    <div className="mt-4">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                        Item Media Submitted by Reporter
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {claim.itemMedia.map((media, index) => (
                          <div
                            key={media.id || index}
                            className="relative h-32 rounded-xl overflow-hidden border border-slate-200 bg-slate-100"
                          >
                            {media.type === 'video' ? (
                              <video src={media.previewUrl} className="w-full h-full object-cover" controls={false} />
                            ) : (
                              <img
                                src={media.previewUrl}
                                alt={`Item media ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            )}
                            {media.type === 'video' && (
                              <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center">
                                <Video className="w-6 h-6 text-white" />
                              </div>
                            )}
                            {media.isPrimary && (
                              <span className="absolute top-1 left-1 px-2 py-1 text-[10px] font-semibold bg-slate-600 text-white rounded-full uppercase">
                                Primary
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-2">
                        These references were uploaded with the original lost item report.
                      </p>
                    </div>
                  )}

                  {claim.status === 'pending' && (
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                      <p className="text-sm text-yellow-700">
                        Your claim is being reviewed. We'll notify you once it's verified.
                      </p>
                    </div>
                  )}
                  {claim.status === 'verified' && (
                    <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                      <p className="text-sm text-blue-700">
                        Your claim has been verified! Please contact the item owner.
                      </p>
                    </div>
                  )}
                  {claim.status === 'returned' && (
                    <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded">
                      <p className="text-sm text-green-700">
                        Item has been successfully returned!
                      </p>
                    </div>
                  )}
                  {claim.status === 'rejected' && (
                    <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded">
                      <p className="text-sm text-red-700">
                        Unfortunately, this claim was rejected. You can contact support for more details.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-2xl font-bold text-slate-800 mb-2">No claims yet</h3>
          <p className="text-slate-600">You haven't submitted any claims yet.</p>
        </div>
      )}
    </div>
  );
};

export default MyClaims;