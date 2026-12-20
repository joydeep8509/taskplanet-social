import Modal from '../ui/Modal';
import Avatar from '../ui/Avatar';

export default function LikesModal({ isOpen, likedBy, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Users who liked this post">
      <h3 style={{ fontSize: 17, fontWeight: 800 }}>Liked by ({likedBy.length})</h3>
      <div className="likes-list">
        {likedBy.map((item) => (
          <div key={item.userId} className="likes-row">
            <Avatar name={item.username} username={item.username} size="sm" />
            <span style={{ fontWeight: 600, fontSize: 14 }}>@{item.username}</span>
          </div>
        ))}
      </div>
    </Modal>
  );
}
