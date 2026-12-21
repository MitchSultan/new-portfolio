"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase/server";

const PAGE_SIZE = 50;

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function GuideSubscribersPage() {
  const [subscribers, setSubscribers] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    const loadSubscribers = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const { data, count, error } = await supabase
          .from("guide_subscribers")
          .select("id, name, email, created_at, updated_at", { count: "exact" })
          .order("updated_at", { ascending: false })
          .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

        if (error) throw error;
        if (!active) return;

        setSubscribers(data || []);
        setTotalCount(count || 0);
      } catch (error) {
        console.error("Failed to load guide subscribers:", error);
        if (!active) return;

        setSubscribers([]);
        setTotalCount(0);
        setErrorMessage(
          "Unable to load guide subscribers. Check that the database migration has been applied.",
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSubscribers();
    return () => {
      active = false;
    };
  }, [page]);

  const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Guide subscribers</h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            People who requested the Search &amp; AI Visibility Playbook.
          </p>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {totalCount} {totalCount === 1 ? "subscriber" : "subscribers"}
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        {loading ? (
          <p className="p-8 text-center text-gray-500">Loading subscribers...</p>
        ) : errorMessage ? (
          <p role="alert" className="p-8 text-center text-red-600">
            {errorMessage}
          </p>
        ) : subscribers.length === 0 ? (
          <p className="p-8 text-center text-gray-500">
            No guide requests yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    First requested
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Last requested
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {subscribers.map((subscriber) => (
                  <tr key={subscriber.id}>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                      {subscriber.name}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                      <a
                        href={`mailto:${subscriber.email}`}
                        className="hover:underline"
                      >
                        {subscriber.email}
                      </a>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                      {formatDate(subscriber.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                      {formatDate(subscriber.updated_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
        <span>
          Page {page + 1} of {pageCount}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(0, current - 1))}
            disabled={page === 0 || loading}
            className="rounded border border-gray-300 px-3 py-2 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:hover:bg-gray-700"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setPage((current) => current + 1)}
            disabled={page + 1 >= pageCount || loading}
            className="rounded border border-gray-300 px-3 py-2 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:hover:bg-gray-700"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
