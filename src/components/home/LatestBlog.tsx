import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

const LatestBlog = () => {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const blogRef = collection(db, "blogs");
        const snapshot = await getDocs(blogRef);

        const blogList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(), // yaha image URL bhi aa raha hoga
        }));

        setPosts(blogList);
      } catch (error) {
        console.log("Error fetching blogs:", error);
      }
    };

    fetchBlogs();
  }, []);

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-12">
          Latest from Our Blog
        </h2>

        {posts.length === 0 ? (
          <p className="text-center text-gray-500">No blogs added yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {posts.map((post) => (
              <article
                key={post.id}
                className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col"
              >
                {/* Blog Image */}
                {post.image && (
                  <img
                    src={post.image} // Cloudinary URL directly
                    alt={post.title}
                    className="w-full h-48 object-cover"
                  />
                )}

                <div className="p-6 flex-1 flex flex-col">
                  <span className="text-sm text-gray-500">{post.date}</span>

                  <h3 className="text-xl font-semibold mt-2 mb-3">
                    {post.title}
                  </h3>

                  <p className="text-gray-600 mb-4 flex-1">{post.excerpt}</p>

                  <a
                    href={`/blog/${post.id}`}
                    className="text-primary font-semibold hover:underline mt-auto"
                  >
                    Read More →
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default LatestBlog;
