using Microsoft.AspNetCore.Mvc;
using TreatySoftware.Templates.WebApi.Requests;

namespace TreatySoftware.Templates.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ExampleController(ILogger<ExampleController> logger) : ControllerBase
{
    private static readonly List<ExampleRequest> _store = [];

    /// <summary>
    /// Gets all example items.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ExampleRequest>), StatusCodes.Status200OK)]
    public IActionResult GetAll()
    {
        logger.LogInformation("Getting all example items");
        return Ok(_store);
    }

    /// <summary>
    /// Gets a single example item by index.
    /// </summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ExampleRequest), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult GetById(int id)
    {
        if (id < 0 || id >= _store.Count)
            throw new KeyNotFoundException($"Item with id {id} was not found.");

        return Ok(_store[id]);
    }

    /// <summary>
    /// Gets all example items matching the given name.
    /// Route uses kebab-case convention: GET api/example/by-name/{name}
    /// </summary>
    [HttpGet("by-name/{name}")]
    [ProducesResponseType(typeof(IEnumerable<ExampleRequest>), StatusCodes.Status200OK)]
    public IActionResult GetByName(string name)
    {
        var results = _store.Where(x => x.Name.Equals(name, StringComparison.OrdinalIgnoreCase));
        return Ok(results);
    }

    /// <summary>
    /// Creates a new example item.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(ExampleRequest), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public IActionResult Create([FromBody] ExampleRequest request)
    {
        logger.LogInformation("Creating example item with name {Name}", request.Name);

        _store.Add(request);

        return CreatedAtAction(nameof(GetById), new { id = _store.Count - 1 }, request);
    }

    /// <summary>
    /// Deletes an example item by index.
    /// </summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult Delete(int id)
    {
        if (id < 0 || id >= _store.Count)
            throw new KeyNotFoundException($"Item with id {id} was not found.");

        _store.RemoveAt(id);

        return NoContent();
    }
}
