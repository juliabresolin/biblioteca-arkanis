interface ApiResponseEntries {
  data: TransformedEntry[]
  status: number
}

// This will change when we have a production URL
const rootUrl = 'http://localhost:3000'

export default async function sitemap() {
  try {
    const url = '/api/routes/contentful/entries'

    const response: AxiosResponse<ApiResponseEntries> = await axios.get(url)

    const blogPostEntries: TransformedEntry[] = response.data.map(
      (entry: TransformedEntry) => {
        return entry.contentType === 'blogPost'
      },
    )

    const blogPosts = blogPostEntries.map((entry: TransformedEntry) => ({
      url: `${URL}/blog/${entry.id}`,
      lastModified: entry.updatedAt,
    }))

    const routes = ['/', '/blog'].map((route) => ({
      url: `${URL}${route}`,
      lastModified: new Date().toISOString(),
    }))

    return [...routes, ...blogPosts]
  } catch (error) {
    console.error('Error', error)
  }
}
