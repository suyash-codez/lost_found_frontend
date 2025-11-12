import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, Calendar, User, Tag, Video, Upload, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatLostItem } from '../lib/formatters';
import apiClient from '../lib/apiClient';

const LostItemDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claimData, setClaimData] = useState({ description: '', contact: '' });
  const [submitting, setSubmitting] = useState(false);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [proofImages, setProofImages] = useState([]);
  const [proofPreviews, setProofPreviews] = useState([]);
  const [proofVideo, setProofVideo] = useState(null);
  const [proofVideoPreview, setProofVideoPreview] = useState(null);
  const resetClaimForm = () => {
    setClaimData({ description: '', contact: '' });
    setProofImages([]);
    setProofPreviews([]);
    setProofVideo(null);
    setProofVideoPreview(null);
  };


  useEffect(() => {
    const fetchItem = async () => {
      try {
        const response = await apiClient.get(`/api/items/lost/${id}`);
        const payload = response.data?.data?.item;
        if (!payload) {
          throw new Error('Item not found');
        }
        const formatted = formatLostItem(payload);
        setItem(formatted);
        setActiveMediaIndex(0);
      } catch (error) {
        console.error('Error fetching item:', error);
        toast.error('Failed to load item details');
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  const handleProofImagesChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const validFiles = [];

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image file`);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is larger than 5MB`);
        return;
      }
      validFiles.push(file);
    });

    if (!validFiles.length) {
      e.target.value = '';
      return;
    }

    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofPreviews((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });

    setProofImages((prev) => [...prev, ...validFiles]);
    e.target.value = '';
  };

  const removeProofImage = (index) => {
    setProofImages((prev) => prev.filter((_, i) => i !== index));
    setProofPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleProofVideoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      toast.error('Please upload a valid video file');
      e.target.value = '';
      return;
    }

    if (file.size > 30 * 1024 * 1024) {
      toast.error('Video size should be less than 30MB');
      e.target.value = '';
      return;
    }

    setProofVideo(file);
    const reader = new FileReader();
    reader.onloadend = () => setProofVideoPreview(reader.result);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const removeProofVideo = () => {
    setProofVideo(null);
    setProofVideoPreview(null);
  };

  const handleClaim = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error('Please login to claim this item');
      navigate('/login');
      return;
    }

    setSubmitting(true);
    try {
      if (!proofImages.length && !proofVideo) {
        toast.error('Please upload at least one proof photo or video');
        setSubmitting(false);
        return;
      }

      const submitData = new FormData();
      submitData.append('item_id', Number(id));
      submitData.append('item_type', 'lost');
      submitData.append('verification_details', JSON.stringify(claimData));

      proofImages.forEach((file) => {
        submitData.append('proof_images', file);
      });

      if (proofVideo) {
        submitData.append('proof_video', proofVideo);
      }

      await apiClient.post('/api/claims', submitData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('Claim submitted successfully!');
      setShowClaimModal(false);
      resetClaimForm();
    } catch (error) {
      const message =
        error.response?.data?.error ||
        error.message ||
        'Failed to submit claim';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const activeMedia = useMemo(
    () => (item?.media && item.media.length > 0 ? item.media[activeMediaIndex] : null),
    [item, activeMediaIndex]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-800">Item not found</h2>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="max-w-4xl mx-auto">
        <div className="glass rounded-2xl overflow-hidden">
          <div className="relative bg-slate-100">
            <div className="relative h-96 w-full">
              {activeMedia ? (
                activeMedia.type === 'image' ? (
                  <img
                    src={activeMedia.previewUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300 relative">
                    <img
                      src={activeMedia.previewUrl}
                      alt={`${item.title} video preview`}
                      className="absolute inset-0 w-full h-full object-cover opacity-60"
                    />
                    <div className="relative z-10 flex flex-col items-center text-center px-6">
                      <Video className="w-14 h-14 text-slate-800 mb-3" />
                      <p className="text-base font-semibold text-slate-800">
                        Video proof available for claim reviewers
                      </p>
                      <p className="text-sm text-slate-600 mt-1">
                        Submit a claim to request admin verification of this item.
                      </p>
                    </div>
                  </div>
                )
              ) : item.image_url ? (
                <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300">
                  <span className="text-9xl">📦</span>
                </div>
              )}
              <div className="absolute top-4 right-4">
                <span className="badge badge-lost text-lg">Lost Item</span>
              </div>
            </div>

            {item.media && item.media.length > 0 && (
              <div className="p-4 border-t border-slate-200 bg-white/70 backdrop-blur">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-slate-700">Verification Gallery</p>
                  <p className="text-xs text-slate-500">
                    Full quality media is only visible to claim reviewers.
                  </p>
                </div>
                <div className="flex items-center gap-3 overflow-x-auto pb-2">
                  {item.media.map((media, index) => (
                    <button
                      key={media.id || index}
                      type="button"
                      onClick={() => setActiveMediaIndex(index)}
                      className={`relative w-24 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                        index === activeMediaIndex
                          ? 'border-blue-500 shadow-lg shadow-blue-100'
                          : 'border-slate-200 hover:border-blue-400'
                      }`}
                    >
                      <img
                        src={media.previewUrl}
                        alt={`${item.title} preview ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {media.type === 'video' && (
                        <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center">
                          <Video className="w-6 h-6 text-white" />
                        </div>
                      )}
                      {media.isPrimary && (
                        <span className="absolute top-1 left-1 px-2 py-1 text-[10px] font-semibold bg-blue-500 text-white rounded-full uppercase tracking-wide">
                          Primary
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="p-8">
            <h1 className="text-4xl font-bold text-slate-800 mb-6" data-testid="item-detail-title">
              {item.title}
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-slate-500">Location</p>
                  <p className="font-medium text-slate-800">{item.location}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-slate-500">Date Lost</p>
                  <p className="font-medium text-slate-800">{item.date}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Tag className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-slate-500">Category</p>
                  <p className="font-medium text-slate-800">{item.category}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-slate-500">Reported by</p>
                  <p className="font-medium text-slate-800">{item.user_name}</p>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-4">Description</h2>
              <p className="text-slate-600 leading-relaxed">{item.description}</p>
              {item.media?.length > 0 && (
                <div className="mt-4 bg-blue-50 border border-blue-200 text-blue-700 rounded-xl p-4 text-sm">
                  Photos are lightly blurred for privacy. Admins can review the original files when verifying claims.
                </div>
              )}
            </div>

            {item.user_email && (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6 mb-6">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">Contact the Owner</h3>
                <p className="text-sm text-blue-700">
                  You can reach out to <span className="font-semibold">{item.user_name}</span> at{' '}
                  <a href={`mailto:${item.user_email}`} className="underline">
                    {item.user_email}
                  </a>{' '}
                  for more details about this item.
                </p>
              </div>
            )}

            <div className="flex gap-4">
              <button
                onClick={() => {
                  resetClaimForm();
                  setShowClaimModal(true);
                }}
                className="flex-1 btn-primary"
                data-testid="claim-item-btn"
              >
                Claim This Item
              </button>
              <button onClick={() => navigate(-1)} className="btn-secondary">
                Go Back
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Claim Modal */}
      {showClaimModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" data-testid="claim-modal">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Claim Item</h2>
            <form onSubmit={handleClaim} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                <textarea
                  value={claimData.description}
                  onChange={(e) => setClaimData({ ...claimData, description: e.target.value })}
                  className="w-full h-32"
                  placeholder="Describe why this item belongs to you..."
                  required
                  data-testid="claim-description"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Contact Information</label>
                <input
                  type="text"
                  value={claimData.contact}
                  onChange={(e) => setClaimData({ ...claimData, contact: e.target.value })}
                  placeholder="Phone or email"
                  required
                  data-testid="claim-contact"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Proof Photos *</label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-5 text-center hover:border-blue-500 transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleProofImagesChange}
                    className="hidden"
                    id="claim-proof-images"
                  />
                  <label htmlFor="claim-proof-images" className="cursor-pointer flex flex-col items-center gap-2">
                    <Upload className="w-7 h-7 text-slate-400" />
                    <p className="text-sm text-slate-600">
                      Upload photos that prove ownership (receipt, serial number, etc.)
                    </p>
                    <p className="text-xs text-slate-500">PNG, JPG up to 5MB each</p>
                  </label>
                </div>
                {proofPreviews.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {proofPreviews.map((preview, index) => (
                      <div key={index} className="relative">
                        <div className="relative w-full h-40 rounded-lg overflow-hidden border-2 border-slate-200">
                          <img src={preview} alt={`Proof preview ${index + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeProofImage(index)}
                            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Optional Proof Video</label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-5 text-center hover:border-blue-500 transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleProofVideoChange}
                    className="hidden"
                    id="claim-proof-video"
                  />
                  <label htmlFor="claim-proof-video" className="cursor-pointer flex flex-col items-center gap-2">
                    <Video className="w-7 h-7 text-slate-400" />
                    <p className="text-sm text-slate-600">
                      Optional: upload a short clip to help admins verify your claim
                    </p>
                    <p className="text-xs text-slate-500">MP4, MOV, or WebM up to 30MB</p>
                  </label>
                </div>
                {proofVideoPreview && (
                  <div className="relative mt-4">
                    <div className="relative w-full rounded-lg overflow-hidden border-2 border-slate-200">
                      <video src={proofVideoPreview} className="w-full" controls />
                      <button
                        type="button"
                        onClick={removeProofVideo}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      Videos are stored securely and only visible to administrators.
                    </p>
                  </div>
                )}
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" disabled={submitting} className="flex-1 btn-primary" data-testid="submit-claim-btn">
                  {submitting ? 'Submitting...' : 'Submit Claim'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowClaimModal(false);
                    resetClaimForm();
                  }}
                  className="flex-1 btn-secondary"
                  data-testid="cancel-claim-btn"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LostItemDetails;